package com.pawconnect.service;

import com.pawconnect.dto.PetQrCertificateRequest;
import com.pawconnect.dto.PetQrCertificateResponse;
import com.pawconnect.entity.Pet;
import com.pawconnect.entity.PetQrCertificate;
import com.pawconnect.exception.BadRequestException;
import com.pawconnect.exception.ResourceNotFoundException;
import com.pawconnect.repository.PetQrCertificateRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.UUID;

@Service
@RequiredArgsConstructor
public class PetQrCertificateService {

    private final PetQrCertificateRepository certificateRepository;
    private final PetService petService;

    @Transactional
    public PetQrCertificateResponse issueOrUpdateCertificate(PetQrCertificateRequest request) {
        if (request.getPetId() == null) {
            throw new BadRequestException("petId is required");
        }

        Pet pet = petService.findPetById(request.getPetId());
        PetQrCertificate existing = certificateRepository.findByPetId(pet.getId()).orElse(null);

        String requestedToken = (request.getQrCodeToken() != null && !request.getQrCodeToken().isBlank())
                ? request.getQrCodeToken().trim()
                : null;

        if (requestedToken != null) {
            boolean tokenTakenByOther = certificateRepository.existsByQrCodeToken(requestedToken)
                    && (existing == null || !requestedToken.equals(existing.getQrCodeToken()));
            if (tokenTakenByOther) {
                throw new BadRequestException("qrCodeToken is already in use");
            }
        }

        PetQrCertificate certificate;
        if (existing != null) {
            certificate = existing;
            if (requestedToken != null) {
                certificate.setQrCodeToken(requestedToken);
            }
        } else {
            String generatedToken = requestedToken != null ? requestedToken : generateUniqueToken();
            certificate = PetQrCertificate.builder()
                    .pet(pet)
                    .qrCodeToken(generatedToken)
                    .active(true)
                    .build();
        }

        if (request.getCertificateUrl() != null) {
            certificate.setCertificateUrl(request.getCertificateUrl());
        }
        if (request.getMicrochipNumber() != null) {
            certificate.setMicrochipNumber(request.getMicrochipNumber());
        }
        if (request.getActive() != null) {
            certificate.setActive(request.getActive());
        }

        return toResponse(certificateRepository.save(certificate));
    }

    private String generateUniqueToken() {
        String token;
        do {
            token = "PAW-QR-" + UUID.randomUUID().toString().substring(0, 8).toUpperCase();
        } while (certificateRepository.existsByQrCodeToken(token));
        return token;
    }

    public PetQrCertificateResponse getByPetId(Long petId) {
        petService.findPetById(petId);
        PetQrCertificate certificate = certificateRepository.findByPetId(petId)
                .orElseThrow(() -> new ResourceNotFoundException("QR certificate not found for pet id: " + petId));
        return toResponse(certificate);
    }

    public PetQrCertificateResponse getByToken(String token) {
        PetQrCertificate certificate = certificateRepository.findByQrCodeToken(token)
                .orElseThrow(() -> new ResourceNotFoundException("QR certificate not found for token: " + token));
        return toResponse(certificate);
    }

    public PetQrCertificateResponse toResponse(PetQrCertificate certificate) {
        Pet pet = certificate.getPet();
        return PetQrCertificateResponse.builder()
                .id(certificate.getId())
                .petId(pet != null ? pet.getId() : null)
                .petName(pet != null ? pet.getName() : null)
                .qrCodeToken(certificate.getQrCodeToken())
                .certificateUrl(certificate.getCertificateUrl())
                .microchipNumber(certificate.getMicrochipNumber())
                .active(certificate.getActive())
                .issuedAt(certificate.getIssuedAt())
                .build();
    }
}