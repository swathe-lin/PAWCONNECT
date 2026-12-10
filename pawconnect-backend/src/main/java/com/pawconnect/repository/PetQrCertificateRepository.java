package com.pawconnect.repository;

import com.pawconnect.entity.PetQrCertificate;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.Optional;

public interface PetQrCertificateRepository extends JpaRepository<PetQrCertificate, Long> {
    Optional<PetQrCertificate> findByPetId(Long petId);
    Optional<PetQrCertificate> findByQrCodeToken(String qrCodeToken);
    boolean existsByQrCodeToken(String qrCodeToken);
}