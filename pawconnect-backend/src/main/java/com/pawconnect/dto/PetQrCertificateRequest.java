package com.pawconnect.dto;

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
public class PetQrCertificateRequest {
    private Long petId;
    private String qrCodeToken;
    private String certificateUrl;
    private String microchipNumber;
    private Boolean active;
}