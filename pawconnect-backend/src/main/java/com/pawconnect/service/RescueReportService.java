package com.pawconnect.service;

import com.pawconnect.dto.RescueReportRequest;
import com.pawconnect.dto.RescueReportResponse;
import com.pawconnect.entity.PetSpecies;
import com.pawconnect.entity.RescueReport;
import com.pawconnect.entity.RescueStatus;
import com.pawconnect.entity.User;
import com.pawconnect.exception.BadRequestException;
import com.pawconnect.exception.ResourceNotFoundException;
import com.pawconnect.repository.RescueReportRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Service
@RequiredArgsConstructor
public class RescueReportService {

    private final RescueReportRepository rescueReportRepository;
    private final UserService userService;

    public List<RescueReportResponse> getAllReports(RescueStatus status) {
        return rescueReportRepository.findAll().stream()
                .filter(r -> status == null || r.getStatus() == status)
                .map(this::toResponse)
                .toList();
    }

    public RescueReportResponse getReportById(Long id) {
        return toResponse(findReportById(id));
    }

    public List<RescueReportResponse> getMyReports(String reporterEmail) {
        User reporter = userService.findUserByEmail(reporterEmail);
        return rescueReportRepository.findByReporterId(reporter.getId()).stream()
                .map(this::toResponse)
                .toList();
    }

    public List<RescueReportResponse> getAssignedReports(String volunteerEmail) {
        User volunteer = userService.findUserByEmail(volunteerEmail);
        return rescueReportRepository.findByAssignedVolunteerId(volunteer.getId()).stream()
                .map(this::toResponse)
                .toList();
    }

    @Transactional
    public RescueReportResponse createReport(String reporterEmail, RescueReportRequest request) {
        if (request.getTitle() == null || request.getTitle().isBlank()) {
            throw new BadRequestException("Title is required");
        }
        if (request.getLocationAddress() == null || request.getLocationAddress().isBlank()) {
            throw new BadRequestException("Location address is required");
        }

        User reporter = userService.findUserByEmail(reporterEmail);

        RescueReport report = RescueReport.builder()
                .title(request.getTitle().trim())
                .species(request.getSpecies() != null ? request.getSpecies() : PetSpecies.OTHER)
                .locationAddress(request.getLocationAddress().trim())
                .latitude(request.getLatitude())
                .longitude(request.getLongitude())
                .description(request.getDescription())
                .photoUrl(request.getPhotoUrl())
                .urgencyLevel(request.getUrgencyLevel() != null && !request.getUrgencyLevel().isBlank()
                        ? request.getUrgencyLevel().trim().toUpperCase()
                        : "MEDIUM")
                .status(RescueStatus.REPORTED)
                .reporter(reporter)
                .build();

        return toResponse(rescueReportRepository.save(report));
    }

    @Transactional
    public RescueReportResponse assignVolunteer(Long reportId, Long volunteerId) {
        RescueReport report = findReportById(reportId);
        User volunteer = userService.findUserById(volunteerId);
        report.setAssignedVolunteer(volunteer);
        return toResponse(rescueReportRepository.save(report));
    }

    @Transactional
    public RescueReportResponse updateStatus(Long reportId, RescueStatus status) {
        if (status == null) {
            throw new BadRequestException("Status is required");
        }
        RescueReport report = findReportById(reportId);
        report.setStatus(status);
        return toResponse(rescueReportRepository.save(report));
    }

    public RescueReport findReportById(Long id) {
        return rescueReportRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Rescue report not found with id: " + id));
    }

    public RescueReportResponse toResponse(RescueReport report) {
        User reporter = report.getReporter();
        User volunteer = report.getAssignedVolunteer();
        return RescueReportResponse.builder()
                .id(report.getId())
                .title(report.getTitle())
                .species(report.getSpecies())
                .locationAddress(report.getLocationAddress())
                .latitude(report.getLatitude())
                .longitude(report.getLongitude())
                .description(report.getDescription())
                .photoUrl(report.getPhotoUrl())
                .urgencyLevel(report.getUrgencyLevel())
                .status(report.getStatus())
                .reporterId(reporter != null ? reporter.getId() : null)
                .reporterName(reporter != null ? reporter.getFullName() : null)
                .assignedVolunteerId(volunteer != null ? volunteer.getId() : null)
                .assignedVolunteerName(volunteer != null ? volunteer.getFullName() : null)
                .createdAt(report.getCreatedAt())
                .updatedAt(report.getUpdatedAt())
                .build();
    }
}