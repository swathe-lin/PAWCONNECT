package com.pawconnect.repository;

import com.pawconnect.entity.Appointment;
import com.pawconnect.entity.AppointmentStatus;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface AppointmentRepository extends JpaRepository<Appointment, Long> {
    List<Appointment> findByPetId(Long petId);
    List<Appointment> findByRequesterId(Long requesterId);
    List<Appointment> findByVetId(Long vetId);
    List<Appointment> findByVetIdAndStatus(Long vetId, AppointmentStatus status);
}