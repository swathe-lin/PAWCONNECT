package com.pawconnect.dto;

import com.pawconnect.entity.AdoptionStatus;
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
public class AdoptionResponse {
    private Long id;
    private Long petId;
    private String petName;
    private String petPhotoUrl;
    private Long adopterId;
    private String adopterName;
    private String adopterEmail;
    private Long reviewedById;
    private String reviewedByName;
    private AdoptionStatus status;
    private String applicationNotes;
    private String reviewNotes;
    private Instant homeCheckDate;
    private Instant createdAt;
    private Instant updatedAt;
}