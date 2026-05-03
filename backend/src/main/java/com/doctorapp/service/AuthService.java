package com.doctorapp.service;

import com.doctorapp.dto.AuthRequest;
import com.doctorapp.dto.AuthResponse;
import com.doctorapp.dto.RegisterRequest;
import com.doctorapp.entity.Doctor;
import com.doctorapp.entity.Role;
import com.doctorapp.entity.User;
import com.doctorapp.exception.BadRequestException;
import com.doctorapp.repository.DoctorRepository;
import com.doctorapp.repository.UserRepository;
import com.doctorapp.security.CustomUserDetails;
import com.doctorapp.security.JwtUtil;
import lombok.RequiredArgsConstructor;
import org.springframework.security.authentication.AuthenticationManager;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
@RequiredArgsConstructor
public class AuthService {

    private final UserRepository userRepository;
    private final DoctorRepository doctorRepository;
    private final PasswordEncoder passwordEncoder;
    private final JwtUtil jwtUtil;
    private final AuthenticationManager authenticationManager;

    @Transactional
    public AuthResponse register(RegisterRequest request) {
        if (userRepository.existsByEmail(request.getEmail())) {
            throw new BadRequestException("Email already in use");
        }

        Role role = request.getRole() != null ? request.getRole() : Role.ROLE_PATIENT;

        User user = User.builder()
                .name(request.getName())
                .email(request.getEmail())
                .password(passwordEncoder.encode(request.getPassword()))
                .role(role)
                .build();

        user = userRepository.save(user);

        if (role == Role.ROLE_DOCTOR) {
            if (request.getSpecialization() == null || request.getExperience() == null || request.getFees() == null) {
                throw new BadRequestException("Doctor specific fields (specialization, experience, fees) are required");
            }
            Doctor doctor = Doctor.builder()
                    .user(user)
                    .specialization(request.getSpecialization())
                    .experience(request.getExperience())
                    .fees(request.getFees())
                    .isAvailableToday(true)
                    .build();
            doctorRepository.save(doctor);
        }

        String jwtToken = jwtUtil.generateToken(new CustomUserDetails(user));

        return AuthResponse.builder()
                .token(jwtToken)
                .id(user.getId())
                .name(user.getName())
                .email(user.getEmail())
                .role(user.getRole())
                .build();
    }

    public AuthResponse login(AuthRequest request) {
        authenticationManager.authenticate(
                new UsernamePasswordAuthenticationToken(request.getEmail(), request.getPassword())
        );

        User user = userRepository.findByEmail(request.getEmail())
                .orElseThrow(() -> new BadRequestException("Invalid email or password"));

        String jwtToken = jwtUtil.generateToken(new CustomUserDetails(user));

        return AuthResponse.builder()
                .token(jwtToken)
                .id(user.getId())
                .name(user.getName())
                .email(user.getEmail())
                .role(user.getRole())
                .build();
    }
}
