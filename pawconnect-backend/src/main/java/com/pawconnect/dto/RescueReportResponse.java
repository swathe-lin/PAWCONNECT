package com.pawconnect.dto;

import com.pawconnect.entity.PetSpecies;
import com.pawconnect.entity.RescueStatus;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

import java.time.Instant;

@Getter
@Setter
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class RescueReportResponse {
    private Long id;
    private String title;
    private PetSpecies species;
    private String locationAddress;
    private Double latitude;
    private Double longitude;
    private String description;
    private String photoUrl;
    private String urgencyLevel;
    private RescueStatus status;
    private Long reporterId;
    private String reporterName;
    private Long assignedVolunteerId;
    private String assignedVolunteerName;
    private Instant createdAt;
    private Instant updatedAt;
}