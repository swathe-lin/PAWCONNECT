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
public class VaccinationRecordResponse {
    private Long id;
    private Long petId;
    private String petName;
    private Long administeredById;
    private String administeredByName;
    private String vaccineName;
    private String batchNumber;
    private LocalDate administeredDate;
    private LocalDate nextDueDate;
    private String notes;
    private Instant createdAt;
}