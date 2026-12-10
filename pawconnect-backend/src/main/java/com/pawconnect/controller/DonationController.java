package com.pawconnect.controller;

import com.pawconnect.dto.DonationRequest;
import com.pawconnect.dto.DonationResponse;
import com.pawconnect.entity.DonationStatus;
import com.pawconnect.service.DonationService;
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
@RequestMapping("/api/donations")
@RequiredArgsConstructor
public class DonationController {

    private final DonationService donationService;

    @PostMapping
    public ResponseEntity<DonationResponse> createDonation(
            Authentication authentication,
            @RequestBody DonationRequest request) {
        return ResponseEntity.status(HttpStatus.CREATED)
                .body(donationService.createDonation(authentication.getName(), request));
    }

    @GetMapping("/mine")
    public ResponseEntity<List<DonationResponse>> getMyDonations(Authentication authentication) {
        return ResponseEntity.ok(donationService.getMyDonations(authentication.getName()));
    }

    @GetMapping("/shelter")
    @PreAuthorize("hasAnyRole('SHELTER', 'ADMIN')")
    public ResponseEntity<List<DonationResponse>> getShelterDonations(Authentication authentication) {
        return ResponseEntity.ok(donationService.getShelterDonations(authentication.getName()));
    }

    @GetMapping
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<List<DonationResponse>> getAllDonations(
            @RequestParam(required = false) DonationStatus status) {
        return ResponseEntity.ok(donationService.getAllDonations(status));
    }

    @PatchMapping("/{id}/status")
    @PreAuthorize("hasAnyRole('SHELTER', 'ADMIN')")
    public ResponseEntity<DonationResponse> updateStatus(
            @PathVariable Long id,
            @RequestParam DonationStatus status) {
        return ResponseEntity.ok(donationService.updateStatus(id, status));
    }
}