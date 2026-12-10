package com.pawconnect.dto;

import com.pawconnect.entity.RoleName;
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
public class RegisterRequest {
    private String fullName;
    private String email;
    private String password;
    private String phone;
    private String city;
    private RoleName role;

    // Optional role-specific fields
    private String shelterName;
    private String registrationNumber;
    private String address;
    private Integer capacity;

    private String serviceArea;
    private String availability;
    private String skills;

    private String licenseNumber;
    private String clinicName;
    private String specialization;
    private Integer yearsOfExperience;

    private String housingType;
    private Boolean hasFencedYard;
    private Boolean hasOtherPets;
    private String experienceNotes;
}