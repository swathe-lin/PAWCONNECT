package com.pawconnect.dto;

import com.pawconnect.entity.PetGender;
import com.pawconnect.entity.PetSpecies;
import com.pawconnect.entity.PetStatus;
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
public class PetRequest {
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
}