package com.pawconnect.repository;

import com.pawconnect.entity.RescueReport;
import com.pawconnect.entity.RescueStatus;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface RescueReportRepository extends JpaRepository<RescueReport, Long> {
    List<RescueReport> findByStatus(RescueStatus status);
    List<RescueReport> findByReporterId(Long reporterId);
    List<RescueReport> findByAssignedVolunteerId(Long volunteerId);
    List<RescueReport> findByLocationAddressContainingIgnoreCase(String location);
}