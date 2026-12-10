package com.pawconnect.repository;

import com.pawconnect.entity.AdopterProfile;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.Optional;

public interface AdopterProfileRepository extends JpaRepository<AdopterProfile, Long> {
    Optional<AdopterProfile> findByUserId(Long userId);
}