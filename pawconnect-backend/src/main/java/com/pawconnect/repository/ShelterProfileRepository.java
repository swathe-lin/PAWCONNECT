package com.pawconnect.repository;

import com.pawconnect.entity.ShelterProfile;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.Optional;

public interface ShelterProfileRepository extends JpaRepository<ShelterProfile, Long> {
    Optional<ShelterProfile> findByUserId(Long userId);
    List<ShelterProfile> findByVerified(Boolean verified);
}