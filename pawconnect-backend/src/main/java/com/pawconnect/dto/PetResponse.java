package com.pawconnect.dto;

import com.pawconnect.entity.PetGender;
import com.pawconnect.entity.PetSpecies;
import com.pawconnect.entity.PetStatus;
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
public class PetResponse {
    private Long id;
    private String name;
    private PetSpecies species;
    private String breed;
    private Integer ageMonths;
    private PetGender gender;
    private String color;
    private Double weightKg;
    private String description;
    private String photoUrl;
    private Boolean vaccinated;
    private Boolean neutered;
    private PetStatus status;
    private Long shelterId;
    private String shelterName;
    private String city;
    private Instant createdAt;
    private Instant updatedAt;
}