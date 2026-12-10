package com.pawconnect.dto;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

import java.math.BigDecimal;

@Getter
@Setter
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class DonationRequest {
    private Long shelterId;
    private BigDecimal amount;
    private String currency;
    private String transactionReference;
    private String message;
}