package com.pawconnect.dto;

import com.pawconnect.entity.PetSpecies;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

@Getter
@Setter
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class RescueReportRequest {
    private String title;
    private PetSpecies species;
    private String locationAddress;
    private Double latitude;
    private Double longitude;
    private String description;
    private String photoUrl;
    private String urgencyLevel;
}