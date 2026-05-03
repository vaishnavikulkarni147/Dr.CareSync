package com.doctorapp.service;

import com.doctorapp.dto.AppointmentRequest;
import com.doctorapp.dto.AppointmentResponse;
import com.doctorapp.entity.Appointment;
import com.doctorapp.entity.AppointmentStatus;
import com.doctorapp.entity.Doctor;
import com.doctorapp.entity.User;
import com.doctorapp.exception.BadRequestException;
import com.doctorapp.exception.ResourceNotFoundException;
import com.doctorapp.repository.AppointmentRepository;
import com.doctorapp.repository.DoctorRepository;
import com.doctorapp.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

import java.util.List;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class AppointmentService {

    private final AppointmentRepository appointmentRepository;
    private final DoctorRepository doctorRepository;
    private final UserRepository userRepository;

    public AppointmentResponse bookAppointment(Long patientId, AppointmentRequest request) {
        User patient = userRepository.findById(patientId)
                .orElseThrow(() -> new ResourceNotFoundException("Patient not found"));

        Doctor doctor = doctorRepository.findById(request.getDoctorId())
                .orElseThrow(() -> new ResourceNotFoundException("Doctor not found"));

        if (!doctor.getIsAvailableToday()) {
            throw new BadRequestException("Doctor is not available today");
        }

        boolean doubleBooking = appointmentRepository.existsByDoctorIdAndDateAndTimeAndStatusNot(
                doctor.getId(), request.getDate(), request.getTime(), AppointmentStatus.REJECTED
        );
        if (doubleBooking) {
            throw new BadRequestException("This time slot is already booked for this doctor");
        }

        Appointment appointment = Appointment.builder()
                .patient(patient)
                .doctor(doctor)
                .date(request.getDate())
                .time(request.getTime())
                .status(AppointmentStatus.PENDING)
                .build();

        return mapToDTO(appointmentRepository.save(appointment));
    }

    public List<AppointmentResponse> getAppointmentsForPatient(Long patientId) {
        return appointmentRepository.findByPatientId(patientId).stream()
                .map(this::mapToDTO)
                .collect(Collectors.toList());
    }

    public List<AppointmentResponse> getAppointmentsForDoctor(Long doctorId) {
        return appointmentRepository.findByDoctorId(doctorId).stream()
                .map(this::mapToDTO)
                .collect(Collectors.toList());
    }

    public List<AppointmentResponse> getAllAppointments() {
        return appointmentRepository.findAll().stream()
                .map(this::mapToDTO)
                .collect(Collectors.toList());
    }

    public AppointmentResponse updateAppointmentStatus(Long id, AppointmentStatus status, Long userId, boolean isDoctor) {
        Appointment appointment = appointmentRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Appointment not found"));
                
        if (isDoctor && !appointment.getDoctor().getUser().getId().equals(userId)) {
             throw new BadRequestException("Not authorized to update this appointment");
        }
        
        appointment.setStatus(status);
        return mapToDTO(appointmentRepository.save(appointment));
    }

    private AppointmentResponse mapToDTO(Appointment appointment) {
        return AppointmentResponse.builder()
                .id(appointment.getId())
                .patientId(appointment.getPatient().getId())
                .patientName(appointment.getPatient().getName())
                .doctorId(appointment.getDoctor().getId())
                .doctorName(appointment.getDoctor().getUser().getName())
                .doctorSpecialization(appointment.getDoctor().getSpecialization())
                .date(appointment.getDate())
                .time(appointment.getTime())
                .status(appointment.getStatus())
                .build();
    }
}
