package com.pawconnect.repository;

import com.pawconnect.entity.Donation;
import com.pawconnect.entity.DonationStatus;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface DonationRepository extends JpaRepository<Donation, Long> {
    List<Donation> findByDonorIdOrderByCreatedAtDesc(Long donorId);
    List<Donation> findByShelterIdOrderByCreatedAtDesc(Long shelterId);
    List<Donation> findByStatus(DonationStatus status);
}