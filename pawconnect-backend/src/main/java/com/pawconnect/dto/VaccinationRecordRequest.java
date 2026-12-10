package com.pawconnect.dto;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

import java.time.LocalDate;

@Getter
@Setter
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class VaccinationRecordRequest {
    private Long petId;
    private String vaccineName;
    private String batchNumber;
    private LocalDate administeredDate;
    private LocalDate nextDueDate;
    private String notes;
}