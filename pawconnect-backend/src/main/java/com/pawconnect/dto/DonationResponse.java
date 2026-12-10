package com.pawconnect.dto;

import com.pawconnect.entity.DonationStatus;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

import java.math.BigDecimal;
import java.time.Instant;

@Getter
@Setter
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class DonationResponse {
    private Long id;
    private Long donorId;
    private String donorName;
    private Long shelterId;
    private String shelterName;
    private BigDecimal amount;
    private String currency;
    private String transactionReference;
    private String message;
    private DonationStatus status;
    private Instant createdAt;
}