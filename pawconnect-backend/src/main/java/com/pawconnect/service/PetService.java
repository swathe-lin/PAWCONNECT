package com.pawconnect.service;

import com.pawconnect.dto.PetRequest;
import com.pawconnect.dto.PetResponse;
import com.pawconnect.entity.Pet;
import com.pawconnect.entity.PetSpecies;
import com.pawconnect.entity.PetStatus;
import com.pawconnect.entity.User;
import com.pawconnect.exception.BadRequestException;
import com.pawconnect.exception.ResourceNotFoundException;
import com.pawconnect.repository.PetRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.security.access.AccessDeniedException;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Service
@RequiredArgsConstructor
public class PetService {

    private final PetRepository petRepository;
    private final UserService userService;

    public List<PetResponse> getAllPets(PetStatus status, PetSpecies species, String city) {
        return petRepository.findAll().stream()
                .filter(p -> status == null || p.getStatus() == status)
                .filter(p -> species == null || p.getSpecies() == species)
                .filter(p -> city == null || city.isBlank() ||
                        (p.getShelter() != null && p.getShelter().getCity() != null &&
                                p.getShelter().getCity().equalsIgnoreCase(city.trim())))
                .map(this::toPetResponse)
                .toList();
    }

    public PetResponse getPetById(Long id) {
        return toPetResponse(findPetById(id));
    }

    public List<PetResponse> getMyShelterPets(String email) {
        User shelterUser = userService.findUserByEmail(email);
        return petRepository.findByShelterId(shelterUser.getId()).stream()
                .map(this::toPetResponse)
                .toList();
    }

    @Transactional
    public PetResponse createPet(String shelterEmail, PetRequest request) {
        if (request.getName() == null || request.getName().isBlank()) {
            throw new BadRequestException("Pet name is required");
        }
        User shelterUser = userService.findUserByEmail(shelterEmail);

        Pet pet = Pet.builder()
                .name(request.getName().trim())
                .species(request.getSpecies())
                .breed(request.getBreed())
                .ageMonths(request.getAgeMonths())
                .gender(request.getGender())
                .color(request.getColor())
                .weightKg(request.getWeightKg())
                .description(request.getDescription())
                .photoUrl(request.getPhotoUrl())
                .vaccinated(Boolean.TRUE.equals(request.getVaccinated()))
                .neutered(Boolean.TRUE.equals(request.getNeutered()))
                .status(request.getStatus() != null ? request.getStatus() : PetStatus.AVAILABLE)
                .shelter(shelterUser)
                .build();

        return toPetResponse(petRepository.save(pet));
    }

    @Transactional
    public PetResponse updatePet(Long petId, String userEmail, PetRequest request) {
        Pet pet = findPetById(petId);
        verifyShelterOwnershipOrAdmin(pet, userEmail);

        if (request.getName() != null && !request.getName().isBlank()) pet.setName(request.getName().trim());
        if (request.getSpecies() != null) pet.setSpecies(request.getSpecies());
        if (request.getBreed() != null) pet.setBreed(request.getBreed());
        if (request.getAgeMonths() != null) pet.setAgeMonths(request.getAgeMonths());
        if (request.getGender() != null) pet.setGender(request.getGender());
        if (request.getColor() != null) pet.setColor(request.getColor());
        if (request.getWeightKg() != null) pet.setWeightKg(request.getWeightKg());
        if (request.getDescription() != null) pet.setDescription(request.getDescription());
        if (request.getPhotoUrl() != null) pet.setPhotoUrl(request.getPhotoUrl());
        if (request.getVaccinated() != null) pet.setVaccinated(request.getVaccinated());
        if (request.getNeutered() != null) pet.setNeutered(request.getNeutered());
        if (request.getStatus() != null) pet.setStatus(request.getStatus());

        return toPetResponse(petRepository.save(pet));
    }

    @Transactional
    public void deletePet(Long petId, String userEmail) {
        Pet pet = findPetById(petId);
        verifyShelterOwnershipOrAdmin(pet, userEmail);
        petRepository.delete(pet);
    }

    public Pet findPetById(Long id) {
        return petRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Pet not found with id: " + id));
    }

    private void verifyShelterOwnershipOrAdmin(Pet pet, String userEmail) {
        User user = userService.findUserByEmail(userEmail);
        boolean isAdmin = user.getRoles().stream()
                .anyMatch(r -> r.getName().name().equals("ROLE_ADMIN"));
        if (!isAdmin && !pet.getShelter().getId().equals(user.getId())) {
            throw new AccessDeniedException("You do not own this pet listing");
        }
    }

    public PetResponse toPetResponse(Pet pet) {
        User shelter = pet.getShelter();
        return PetResponse.builder()
                .id(pet.getId())
                .name(pet.getName())
                .species(pet.getSpecies())
                .breed(pet.getBreed())
                .ageMonths(pet.getAgeMonths())
                .gender(pet.getGender())
                .color(pet.getColor())
                .weightKg(pet.getWeightKg())
                .description(pet.getDescription())
                .photoUrl(pet.getPhotoUrl())
                .vaccinated(pet.getVaccinated())
                .neutered(pet.getNeutered())
                .status(pet.getStatus())
                .shelterId(shelter != null ? shelter.getId() : null)
                .shelterName(shelter != null ? shelter.getFullName() : null)
                .city(shelter != null ? shelter.getCity() : null)
                .createdAt(pet.getCreatedAt())
                .updatedAt(pet.getUpdatedAt())
                .build();
    }
}