package com.pawconnect.dto;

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
public class PetQrCertificateResponse {
    private Long id;
    private Long petId;
    private String petName;
    private String qrCodeToken;
    private String certificateUrl;
    private String microchipNumber;
    private Boolean active;
    private Instant issuedAt;
}