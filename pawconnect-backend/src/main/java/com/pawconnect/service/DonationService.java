package com.pawconnect.service;

import com.pawconnect.dto.DonationRequest;
import com.pawconnect.dto.DonationResponse;
import com.pawconnect.entity.Donation;
import com.pawconnect.entity.DonationStatus;
import com.pawconnect.entity.User;
import com.pawconnect.exception.BadRequestException;
import com.pawconnect.exception.ResourceNotFoundException;
import com.pawconnect.repository.DonationRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.util.List;

@Service
@RequiredArgsConstructor
public class DonationService {

    private final DonationRepository donationRepository;
    private final UserService userService;

    @Transactional
    public DonationResponse createDonation(String donorEmail, DonationRequest request) {
        if (request.getShelterId() == null) {
            throw new BadRequestException("shelterId is required");
        }
        if (request.getAmount() == null || request.getAmount().compareTo(BigDecimal.ZERO) <= 0) {
            throw new BadRequestException("amount must be greater than zero");
        }

        User donor = userService.findUserByEmail(donorEmail);
        User shelter = userService.findUserById(request.getShelterId());

        Donation donation = Donation.builder()
                .donor(donor)
                .shelter(shelter)
                .amount(request.getAmount())
                .currency(request.getCurrency() != null && !request.getCurrency().isBlank()
                        ? request.getCurrency().trim().toUpperCase()
                        : "INR")
                .transactionReference(request.getTransactionReference())
                .message(request.getMessage())
                .status(DonationStatus.COMPLETED)
                .build();

        return toResponse(donationRepository.save(donation));
    }

    public List<DonationResponse> getMyDonations(String donorEmail) {
        User donor = userService.findUserByEmail(donorEmail);
        return donationRepository.findByDonorIdOrderByCreatedAtDesc(donor.getId()).stream()
                .map(d -> toResponse(d))
                .toList();
    }

    public List<DonationResponse> getShelterDonations(String shelterEmail) {
        User shelter = userService.findUserByEmail(shelterEmail);
        return donationRepository.findByShelterIdOrderByCreatedAtDesc(shelter.getId()).stream()
                .map(d -> toResponse(d))
                .toList();
    }

    public List<DonationResponse> getAllDonations(DonationStatus status) {
        List<Donation> list = (status != null)
                ? donationRepository.findByStatus(status)
                : donationRepository.findAll();
        return list.stream()
                .map(d -> toResponse(d))
                .toList();
    }

    @Transactional
    public DonationResponse updateStatus(Long donationId, DonationStatus status) {
        if (status == null) {
            throw new BadRequestException("status is required");
        }
        Donation donation = donationRepository.findById(donationId)
                .orElseThrow(() -> new ResourceNotFoundException("Donation not found with id: " + donationId));
        donation.setStatus(status);
        return toResponse(donationRepository.save(donation));
    }

    public DonationResponse toResponse(Donation donation) {
        User donor = donation.getDonor();
        User shelter = donation.getShelter();
        return DonationResponse.builder()
                .id(donation.getId())
                .donorId(donor != null ? donor.getId() : null)
                .donorName(donor != null ? donor.getFullName() : null)
                .shelterId(shelter != null ? shelter.getId() : null)
                .shelterName(shelter != null ? shelter.getFullName() : null)
                .amount(donation.getAmount())
                .currency(donation.getCurrency())
                .transactionReference(donation.getTransactionReference())
                .message(donation.getMessage())
                .status(donation.getStatus())
                .createdAt(donation.getCreatedAt())
                .build();
    }
}