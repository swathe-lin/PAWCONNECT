package com.pawconnect.service;

import com.pawconnect.dto.MedicalRecordRequest;
import com.pawconnect.dto.MedicalRecordResponse;
import com.pawconnect.entity.MedicalRecord;
import com.pawconnect.entity.Pet;
import com.pawconnect.entity.User;
import com.pawconnect.exception.BadRequestException;
import com.pawconnect.exception.ResourceNotFoundException;
import com.pawconnect.repository.MedicalRecordRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDate;
import java.util.List;

@Service
@RequiredArgsConstructor
public class MedicalRecordService {

    private final MedicalRecordRepository medicalRecordRepository;
    private final PetService petService;
    private final UserService userService;

    @Transactional
    public MedicalRecordResponse createRecord(String vetEmail, MedicalRecordRequest request) {
        if (request.getPetId() == null) {
            throw new BadRequestException("petId is required");
        }
        if (request.getDiagnosis() == null || request.getDiagnosis().isBlank()) {
            throw new BadRequestException("diagnosis is required");
        }

        Pet pet = petService.findPetById(request.getPetId());
        User vet = userService.findUserByEmail(vetEmail);

        MedicalRecord record = MedicalRecord.builder()
                .pet(pet)
                .vet(vet)
                .diagnosis(request.getDiagnosis().trim())
                .treatment(request.getTreatment())
                .prescription(request.getPrescription())
                .visitDate(request.getVisitDate() != null ? request.getVisitDate() : LocalDate.now())
                .nextFollowUpDate(request.getNextFollowUpDate())
                .attachmentUrl(request.getAttachmentUrl())
                .build();

        return toResponse(medicalRecordRepository.save(record));
    }

    public List<MedicalRecordResponse> getRecordsByPetId(Long petId) {
        petService.findPetById(petId);
        return medicalRecordRepository.findByPetIdOrderByVisitDateDesc(petId).stream()
                .map(record -> toResponse(record))
                .toList();
    }

    public List<MedicalRecordResponse> getRecordsByVet(String vetEmail) {
        User vet = userService.findUserByEmail(vetEmail);
        return medicalRecordRepository.findByVetId(vet.getId()).stream()
                .map(record -> toResponse(record))
                .toList();
    }

    public MedicalRecordResponse getRecordById(Long id) {
        return toResponse(findRecordById(id));
    }

    public MedicalRecord findRecordById(Long id) {
        return medicalRecordRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Medical record not found with id: " + id));
    }

    public MedicalRecordResponse toResponse(MedicalRecord record) {
        Pet pet = record.getPet();
        User vet = record.getVet();
        return MedicalRecordResponse.builder()
                .id(record.getId())
                .petId(pet != null ? pet.getId() : null)
                .petName(pet != null ? pet.getName() : null)
                .vetId(vet != null ? vet.getId() : null)
                .vetName(vet != null ? vet.getFullName() : null)
                .diagnosis(record.getDiagnosis())
                .treatment(record.getTreatment())
                .prescription(record.getPrescription())
                .visitDate(record.getVisitDate())
                .nextFollowUpDate(record.getNextFollowUpDate())
                .attachmentUrl(record.getAttachmentUrl())
                .createdAt(record.getCreatedAt())
                .build();
    }
}