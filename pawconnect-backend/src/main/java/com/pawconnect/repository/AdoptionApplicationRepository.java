package com.pawconnect.repository;

import com.pawconnect.entity.AdoptionApplication;
import com.pawconnect.entity.AdoptionStatus;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface AdoptionApplicationRepository extends JpaRepository<AdoptionApplication, Long> {
    List<AdoptionApplication> findByAdopterId(Long adopterId);
    List<AdoptionApplication> findByPetId(Long petId);
    List<AdoptionApplication> findByPetShelterId(Long shelterId);
    List<AdoptionApplication> findByStatus(AdoptionStatus status);
    boolean existsByPetIdAndAdopterId(Long petId, Long adopterId);
}