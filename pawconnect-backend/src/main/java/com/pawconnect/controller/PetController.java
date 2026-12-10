package com.pawconnect.controller;

import com.pawconnect.dto.PetRequest;
import com.pawconnect.dto.PetResponse;
import com.pawconnect.entity.PetSpecies;
import com.pawconnect.entity.PetStatus;
import com.pawconnect.service.PetService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;

@RestController
@RequestMapping("/api/pets")
@RequiredArgsConstructor
public class PetController {

    private final PetService petService;

    @GetMapping
    public ResponseEntity<List<PetResponse>> getAllPets(
            @RequestParam(required = false) PetStatus status,
            @RequestParam(required = false) PetSpecies species,
            @RequestParam(required = false) String city) {
        return ResponseEntity.ok(petService.getAllPets(status, species, city));
    }

    @GetMapping("/{id}")
    public ResponseEntity<PetResponse> getPetById(@PathVariable Long id) {
        return ResponseEntity.ok(petService.getPetById(id));
    }

    @GetMapping("/shelter/mine")
    @PreAuthorize("hasRole('SHELTER')")
    public ResponseEntity<List<PetResponse>> getMyShelterPets(Authentication authentication) {
        return ResponseEntity.ok(petService.getMyShelterPets(authentication.getName()));
    }

    @PostMapping
    @PreAuthorize("hasAnyRole('SHELTER', 'ADMIN')")
    public ResponseEntity<PetResponse> createPet(
            Authentication authentication,
            @RequestBody PetRequest request) {
        return ResponseEntity.status(HttpStatus.CREATED)
                .body(petService.createPet(authentication.getName(), request));
    }

    @PutMapping("/{id}")
    @PreAuthorize("hasAnyRole('SHELTER', 'ADMIN')")
    public ResponseEntity<PetResponse> updatePet(
            @PathVariable Long id,
            Authentication authentication,
            @RequestBody PetRequest request) {
        return ResponseEntity.ok(petService.updatePet(id, authentication.getName(), request));
    }

    @DeleteMapping("/{id}")
    @PreAuthorize("hasAnyRole('SHELTER', 'ADMIN')")
    public ResponseEntity<Void> deletePet(
            @PathVariable Long id,
            Authentication authentication) {
        petService.deletePet(id, authentication.getName());
        return ResponseEntity.noContent().build();
    }
}