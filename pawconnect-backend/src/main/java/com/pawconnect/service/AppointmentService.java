package com.pawconnect.service;

import com.pawconnect.dto.AppointmentRequest;
import com.pawconnect.dto.AppointmentResponse;
import com.pawconnect.entity.Appointment;
import com.pawconnect.entity.AppointmentStatus;
import com.pawconnect.entity.Pet;
import com.pawconnect.entity.User;
import com.pawconnect.exception.BadRequestException;
import com.pawconnect.exception.ResourceNotFoundException;
import com.pawconnect.repository.AppointmentRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Service
@RequiredArgsConstructor
public class AppointmentService {

    private final AppointmentRepository appointmentRepository;
    private final PetService petService;
    private final UserService userService;

    @Transactional
    public AppointmentResponse createAppointment(String requesterEmail, AppointmentRequest request) {
        if (request.getPetId() == null) {
            throw new BadRequestException("petId is required");
        }
        if (request.getVetId() == null) {
            throw new BadRequestException("vetId is required");
        }
        if (request.getScheduledAt() == null) {
            throw new BadRequestException("scheduledAt is required");
        }
        if (request.getReason() == null || request.getReason().isBlank()) {
            throw new BadRequestException("reason is required");
        }

        User requester = userService.findUserByEmail(requesterEmail);
        Pet pet = petService.findPetById(request.getPetId());
        User vet = userService.findUserById(request.getVetId());

        Appointment appointment = Appointment.builder()
                .pet(pet)
                .requester(requester)
                .vet(vet)
                .scheduledAt(request.getScheduledAt())
                .reason(request.getReason().trim())
                .status(AppointmentStatus.REQUESTED)
                .notes(request.getNotes())
                .build();

        return toResponse(appointmentRepository.save(appointment));
    }

    public List<AppointmentResponse> getMyAppointments(String requesterEmail) {
        User requester = userService.findUserByEmail(requesterEmail);
        return appointmentRepository.findByRequesterId(requester.getId()).stream()
                .map(this::toResponse)
                .toList();
    }

    public List<AppointmentResponse> getVetAppointments(String vetEmail) {
        User vet = userService.findUserByEmail(vetEmail);
        return appointmentRepository.findByVetId(vet.getId()).stream()
                .map(this::toResponse)
                .toList();
    }

    @Transactional
    public AppointmentResponse updateStatus(Long appointmentId, AppointmentStatus status, String notes) {
        if (status == null) {
            throw new BadRequestException("Status is required");
        }
        Appointment appointment = appointmentRepository.findById(appointmentId)
                .orElseThrow(() -> new ResourceNotFoundException("Appointment not found with id: " + appointmentId));

        appointment.setStatus(status);
        if (notes != null) {
            appointment.setNotes(notes);
        }

        return toResponse(appointmentRepository.save(appointment));
    }

    public Appointment findAppointmentById(Long id) {
        return appointmentRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Appointment not found with id: " + id));
    }

    public AppointmentResponse toResponse(Appointment appointment) {
        Pet pet = appointment.getPet();
        User requester = appointment.getRequester();
        User vet = appointment.getVet();
        return AppointmentResponse.builder()
                .id(appointment.getId())
                .petId(pet != null ? pet.getId() : null)
                .petName(pet != null ? pet.getName() : null)
                .requesterId(requester != null ? requester.getId() : null)
                .requesterName(requester != null ? requester.getFullName() : null)
                .vetId(vet != null ? vet.getId() : null)
                .vetName(vet != null ? vet.getFullName() : null)
                .scheduledAt(appointment.getScheduledAt())
                .reason(appointment.getReason())
                .status(appointment.getStatus())
                .notes(appointment.getNotes())
                .createdAt(appointment.getCreatedAt())
                .updatedAt(appointment.getUpdatedAt())
                .build();
    }
}