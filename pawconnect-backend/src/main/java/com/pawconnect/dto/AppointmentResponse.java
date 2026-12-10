package com.pawconnect.dto;

import com.pawconnect.entity.AppointmentStatus;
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
public class AppointmentResponse {
    private Long id;
    private Long petId;
    private String petName;
    private Long requesterId;
    private String requesterName;
    private Long vetId;
    private String vetName;
    private Instant scheduledAt;
    private String reason;
    private AppointmentStatus status;
    private String notes;
    private Instant createdAt;
    private Instant updatedAt;
}