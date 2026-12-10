package com.pawconnect.controller;

import com.pawconnect.dto.RescueReportRequest;
import com.pawconnect.dto.RescueReportResponse;
import com.pawconnect.entity.RescueStatus;
import com.pawconnect.service.RescueReportService;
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
@RequestMapping("/api/rescues")
@RequiredArgsConstructor
public class RescueReportController {

    private final RescueReportService rescueReportService;

    @GetMapping
    public ResponseEntity<List<RescueReportResponse>> getAllReports(
            @RequestParam(required = false) RescueStatus status) {
        return ResponseEntity.ok(rescueReportService.getAllReports(status));
    }

    @GetMapping("/{id}")
    public ResponseEntity<RescueReportResponse> getReportById(@PathVariable Long id) {
        return ResponseEntity.ok(rescueReportService.getReportById(id));
    }

    @GetMapping("/mine")
    public ResponseEntity<List<RescueReportResponse>> getMyReports(Authentication authentication) {
        return ResponseEntity.ok(rescueReportService.getMyReports(authentication.getName()));
    }

    @GetMapping("/assigned")
    @PreAuthorize("hasAnyRole('VOLUNTEER', 'SHELTER', 'ADMIN')")
    public ResponseEntity<List<RescueReportResponse>> getAssignedReports(Authentication authentication) {
        return ResponseEntity.ok(rescueReportService.getAssignedReports(authentication.getName()));
    }

    @PostMapping
    public ResponseEntity<RescueReportResponse> createReport(
            Authentication authentication,
            @RequestBody RescueReportRequest request) {
        return ResponseEntity.status(HttpStatus.CREATED)
                .body(rescueReportService.createReport(authentication.getName(), request));
    }

    @PatchMapping("/{id}/assign")
    @PreAuthorize("hasAnyRole('VOLUNTEER', 'SHELTER', 'ADMIN')")
    public ResponseEntity<RescueReportResponse> assignVolunteer(
            @PathVariable Long id,
            @RequestParam Long volunteerId) {
        return ResponseEntity.ok(rescueReportService.assignVolunteer(id, volunteerId));
    }

    @PatchMapping("/{id}/status")
    @PreAuthorize("hasAnyRole('VOLUNTEER', 'SHELTER', 'ADMIN')")
    public ResponseEntity<RescueReportResponse> updateStatus(
            @PathVariable Long id,
            @RequestParam RescueStatus status) {
        return ResponseEntity.ok(rescueReportService.updateStatus(id, status));
    }
}