package com.pawconnect.repository;

import com.pawconnect.entity.VaccinationRecord;
import org.springframework.data.jpa.repository.JpaRepository;

import java.time.LocalDate;
import java.util.List;

public interface VaccinationRecordRepository extends JpaRepository<VaccinationRecord, Long> {
    List<VaccinationRecord> findByPetIdOrderByAdministeredDateDesc(Long petId);
    List<VaccinationRecord> findByNextDueDateLessThanEqual(LocalDate date);
}