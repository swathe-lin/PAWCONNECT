package com.pawconnect.service;

import com.pawconnect.dto.AdoptionRequest;
import com.pawconnect.dto.AdoptionResponse;
import com.pawconnect.entity.AdoptionApplication;
import com.pawconnect.entity.AdoptionStatus;
import com.pawconnect.entity.Pet;
import com.pawconnect.entity.PetStatus;
import com.pawconnect.entity.User;
import com.pawconnect.exception.BadRequestException;
import com.pawconnect.exception.ResourceNotFoundException;
import com.pawconnect.repository.AdoptionApplicationRepository;
import com.pawconnect.repository.PetRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.security.access.AccessDeniedException;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Service
@RequiredArgsConstructor
public class AdoptionService {

    private final AdoptionApplicationRepository applicationRepository;
    private final PetRepository petRepository;
    private final PetService petService;
    private final UserService userService;

    @Transactional
    public AdoptionResponse submitApplication(String adopterEmail, AdoptionRequest request) {
        if (request.getPetId() == null) {
            throw new BadRequestException("petId is required");
        }

        User adopter = userService.findUserByEmail(adopterEmail);
        Pet pet = petService.findPetById(request.getPetId());

        if (pet.getStatus() != PetStatus.AVAILABLE) {
            throw new BadRequestException("This pet is not currently available for adoption");
        }

        AdoptionApplication application = AdoptionApplication.builder()
                .pet(pet)
                .adopter(adopter)
                .status(AdoptionStatus.SUBMITTED)
                .applicationNotes(request.getApplicationNotes())
                .homeCheckDate(request.getHomeCheckDate())
                .build();

        return toAdoptionResponse(applicationRepository.save(application));
    }

    public List<AdoptionResponse> getMyApplications(String adopterEmail) {
        User adopter = userService.findUserByEmail(adopterEmail);
        return applicationRepository.findByAdopterId(adopter.getId()).stream()
                .map(this::toAdoptionResponse)
                .toList();
    }

    public List<AdoptionResponse> getShelterApplications(String shelterEmail) {
        User shelterUser = userService.findUserByEmail(shelterEmail);
        return applicationRepository.findByPetShelterId(shelterUser.getId()).stream()
                .map(this::toAdoptionResponse)
                .toList();
    }

    @Transactional
    public AdoptionResponse reviewApplication(
            Long applicationId, String reviewerEmail, AdoptionStatus decision, String reviewNotes) {
        AdoptionApplication application = applicationRepository.findById(applicationId)
                .orElseThrow(() -> new ResourceNotFoundException("Adoption application not found with id: " + applicationId));

        User reviewer = userService.findUserByEmail(reviewerEmail);
        boolean isAdmin = reviewer.getRoles().stream()
                .anyMatch(r -> r.getName().name().equals("ROLE_ADMIN"));

        if (!isAdmin && !application.getPet().getShelter().getId().equals(reviewer.getId())) {
            throw new AccessDeniedException("You do not have permission to review this application");
        }

        application.setStatus(decision);
        application.setReviewedBy(reviewer);
        if (reviewNotes != null) {
            application.setReviewNotes(reviewNotes);
        }

        Pet pet = application.getPet();
        if (decision == AdoptionStatus.APPROVED || decision == AdoptionStatus.COMPLETED) {
            pet.setStatus(PetStatus.ADOPTED);
            petRepository.save(pet);
        } else if ((decision == AdoptionStatus.UNDER_REVIEW || decision == AdoptionStatus.HOME_CHECK_SCHEDULED)
                && pet.getStatus() == PetStatus.AVAILABLE) {
            pet.setStatus(PetStatus.PENDING_ADOPTION);
            petRepository.save(pet);
        } else if ((decision == AdoptionStatus.REJECTED || decision == AdoptionStatus.WITHDRAWN)
                && pet.getStatus() == PetStatus.PENDING_ADOPTION) {
            pet.setStatus(PetStatus.AVAILABLE);
            petRepository.save(pet);
        }

        return toAdoptionResponse(applicationRepository.save(application));
    }

    public AdoptionResponse toAdoptionResponse(AdoptionApplication app) {
        User reviewedBy = app.getReviewedBy();
        return AdoptionResponse.builder()
                .id(app.getId())
                .petId(app.getPet().getId())
                .petName(app.getPet().getName())
                .petPhotoUrl(app.getPet().getPhotoUrl())
                .adopterId(app.getAdopter().getId())
                .adopterName(app.getAdopter().getFullName())
                .adopterEmail(app.getAdopter().getEmail())
                .reviewedById(reviewedBy != null ? reviewedBy.getId() : null)
                .reviewedByName(reviewedBy != null ? reviewedBy.getFullName() : null)
                .status(app.getStatus())
                .applicationNotes(app.getApplicationNotes())
                .reviewNotes(app.getReviewNotes())
                .homeCheckDate(app.getHomeCheckDate())
                .createdAt(app.getCreatedAt())
                .updatedAt(app.getUpdatedAt())
                .build();
    }
}