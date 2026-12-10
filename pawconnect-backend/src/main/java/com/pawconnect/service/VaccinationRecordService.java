package com.pawconnect.service;

import com.pawconnect.dto.VaccinationRecordRequest;
import com.pawconnect.dto.VaccinationRecordResponse;
import com.pawconnect.entity.Pet;
import com.pawconnect.entity.User;
import com.pawconnect.entity.VaccinationRecord;
import com.pawconnect.exception.BadRequestException;
import com.pawconnect.exception.ResourceNotFoundException;
import com.pawconnect.repository.VaccinationRecordRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDate;
import java.util.List;

@Service
@RequiredArgsConstructor
public class VaccinationRecordService {

    private final VaccinationRecordRepository vaccinationRecordRepository;
    private final PetService petService;
    private final UserService userService;

    @Transactional
    public VaccinationRecordResponse createRecord(String vetEmail, VaccinationRecordRequest request) {
        if (request.getPetId() == null) {
            throw new BadRequestException("petId is required");
        }
        if (request.getVaccineName() == null || request.getVaccineName().isBlank()) {
            throw new BadRequestException("vaccineName is required");
        }

        Pet pet = petService.findPetById(request.getPetId());
        User vet = userService.findUserByEmail(vetEmail);

        VaccinationRecord record = VaccinationRecord.builder()
                .pet(pet)
                .administeredBy(vet)
                .vaccineName(request.getVaccineName().trim())
                .batchNumber(request.getBatchNumber())
                .administeredDate(request.getAdministeredDate() != null
                        ? request.getAdministeredDate()
                        : LocalDate.now())
                .nextDueDate(request.getNextDueDate())
                .notes(request.getNotes())
                .build();

        return toResponse(vaccinationRecordRepository.save(record));
    }

    public List<VaccinationRecordResponse> getRecordsByPetId(Long petId) {
        petService.findPetById(petId);
        return vaccinationRecordRepository.findByPetIdOrderByAdministeredDateDesc(petId).stream()
                .map(record -> toResponse(record))
                .toList();
    }

    public List<VaccinationRecordResponse> getDueOnOrBefore(LocalDate date) {
        LocalDate targetDate = date != null ? date : LocalDate.now();
        return vaccinationRecordRepository.findByNextDueDateLessThanEqual(targetDate).stream()
                .map(record -> toResponse(record))
                .toList();
    }

    public VaccinationRecordResponse getRecordById(Long id) {
        return toResponse(findRecordById(id));
    }

    public VaccinationRecord findRecordById(Long id) {
        return vaccinationRecordRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Vaccination record not found with id: " + id));
    }

    public VaccinationRecordResponse toResponse(VaccinationRecord record) {
        Pet pet = record.getPet();
        User vet = record.getAdministeredBy();
        return VaccinationRecordResponse.builder()
                .id(record.getId())
                .petId(pet != null ? pet.getId() : null)
                .petName(pet != null ? pet.getName() : null)
                .administeredById(vet != null ? vet.getId() : null)
                .administeredByName(vet != null ? vet.getFullName() : null)
                .vaccineName(record.getVaccineName())
                .batchNumber(record.getBatchNumber())
                .administeredDate(record.getAdministeredDate())
                .nextDueDate(record.getNextDueDate())
                .notes(record.getNotes())
                .createdAt(record.getCreatedAt())
                .build();
    }
}