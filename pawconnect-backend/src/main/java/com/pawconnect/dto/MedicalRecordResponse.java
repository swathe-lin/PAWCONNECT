package com.pawconnect.dto;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

import java.time.Instant;
import java.time.LocalDate;

@Getter
@Setter
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class MedicalRecordResponse {
    private Long id;
    private Long petId;
    private String petName;
    private Long vetId;
    private String vetName;
    private String diagnosis;
    private String treatment;
    private String prescription;
    private LocalDate visitDate;
    private LocalDate nextFollowUpDate;
    private String attachmentUrl;
    private Instant createdAt;
}