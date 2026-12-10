package com.pawconnect.repository;

import com.pawconnect.entity.VeterinarianProfile;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.Optional;

public interface VeterinarianProfileRepository extends JpaRepository<VeterinarianProfile, Long> {
    Optional<VeterinarianProfile> findByUserId(Long userId);
    List<VeterinarianProfile> findByVerified(Boolean verified);
}