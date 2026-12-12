package com.pawconnect.controller;

import com.pawconnect.dto.AdoptionRequest;
import com.pawconnect.dto.AdoptionResponse;
import com.pawconnect.entity.AdoptionStatus;
import com.pawconnect.service.AdoptionService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PatchMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;

@RestController
@RequestMapping("/api/adoptions")
@RequiredArgsConstructor
public class AdoptionController {

    private final AdoptionService adoptionService;

    @GetMapping
    public ResponseEntity<List<AdoptionResponse>> getAdoptions(Authentication authentication) {
        if (authentication == null || !authentication.isAuthenticated()
                || "anonymousUser".equals(authentication.getPrincipal())) {
            return ResponseEntity.ok(List.of());
        }

        boolean isShelter = authentication.getAuthorities().stream()
                .anyMatch(a -> "ROLE_SHELTER".equals(a.getAuthority()));
        if (isShelter) {
            return ResponseEntity.ok(adoptionService.getShelterApplications(authentication.getName()));
        }

        boolean isAdopter = authentication.getAuthorities().stream()
                .anyMatch(a -> "ROLE_ADOPTER".equals(a.getAuthority()));
        if (isAdopter) {
            return ResponseEntity.ok(adoptionService.getMyApplications(authentication.getName()));
        }

        return ResponseEntity.ok(List.of());
    }

    @PostMapping
    @PreAuthorize("hasRole('ADOPTER')")
    public ResponseEntity<AdoptionResponse> submitApplication(
            Authentication authentication,
            @RequestBody AdoptionRequest request) {
        return ResponseEntity.status(HttpStatus.CREATED)
                .body(adoptionService.submitApplication(authentication.getName(), request));
    }

    @GetMapping("/mine")
    @PreAuthorize("hasRole('ADOPTER')")
    public ResponseEntity<List<AdoptionResponse>> getMyApplications(Authentication authentication) {
        return ResponseEntity.ok(adoptionService.getMyApplications(authentication.getName()));
    }

    @GetMapping("/shelter")
    @PreAuthorize("hasRole('SHELTER')")
    public ResponseEntity<List<AdoptionResponse>> getShelterApplications(Authentication authentication) {
        return ResponseEntity.ok(adoptionService.getShelterApplications(authentication.getName()));
    }

    @PatchMapping("/{id}/review")
    @PreAuthorize("hasAnyRole('SHELTER', 'ADMIN')")
    public ResponseEntity<AdoptionResponse> reviewApplication(
            @PathVariable Long id,
            Authentication authentication,
            @RequestParam AdoptionStatus status,
            @RequestParam(required = false) String notes) {
        return ResponseEntity.ok(
                adoptionService.reviewApplication(id, authentication.getName(), status, notes));
    }
}