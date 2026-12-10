package com.pawconnect.repository;

import com.pawconnect.entity.Pet;
import com.pawconnect.entity.PetSpecies;
import com.pawconnect.entity.PetStatus;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface PetRepository extends JpaRepository<Pet, Long> {
    List<Pet> findByStatus(PetStatus status);
    List<Pet> findBySpecies(PetSpecies species);
    List<Pet> findByStatusAndSpecies(PetStatus status, PetSpecies species);
    List<Pet> findByShelterId(Long shelterId);
    List<Pet> findByNameContainingIgnoreCase(String name);
}