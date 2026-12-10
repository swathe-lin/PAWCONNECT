package com.pawconnect.service;

import com.pawconnect.dto.AuthResponse;
import com.pawconnect.dto.LoginRequest;
import com.pawconnect.dto.RegisterRequest;
import com.pawconnect.dto.UserResponse;
import com.pawconnect.entity.AccountStatus;
import com.pawconnect.entity.AdopterProfile;
import com.pawconnect.entity.Role;
import com.pawconnect.entity.RoleName;
import com.pawconnect.entity.ShelterProfile;
import com.pawconnect.entity.User;
import com.pawconnect.entity.VeterinarianProfile;
import com.pawconnect.entity.VolunteerProfile;
import com.pawconnect.repository.AdopterProfileRepository;
import com.pawconnect.repository.RoleRepository;
import com.pawconnect.repository.ShelterProfileRepository;
import com.pawconnect.repository.UserRepository;
import com.pawconnect.repository.VeterinarianProfileRepository;
import com.pawconnect.repository.VolunteerProfileRepository;
import com.pawconnect.security.CustomUserDetailsService;
import com.pawconnect.security.JwtService;
import lombok.RequiredArgsConstructor;
import org.springframework.security.authentication.AuthenticationManager;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.Set;

@Service
@RequiredArgsConstructor
public class AuthService {

    private final UserRepository userRepository;
    private final RoleRepository roleRepository;
    private final AdopterProfileRepository adopterProfileRepository;
    private final ShelterProfileRepository shelterProfileRepository;
    private final VolunteerProfileRepository volunteerProfileRepository;
    private final VeterinarianProfileRepository veterinarianProfileRepository;
    private final PasswordEncoder passwordEncoder;
    private final AuthenticationManager authenticationManager;
    private final CustomUserDetailsService userDetailsService;
    private final JwtService jwtService;

    @Transactional
    public AuthResponse register(RegisterRequest request) {
        String email = request.getEmail().trim().toLowerCase();

        if (userRepository.existsByEmail(email)) {
            throw new IllegalArgumentException("Email is already registered: " + email);
        }

        RoleName targetRoleName = request.getRole() != null ? request.getRole() : RoleName.ADOPTER;
        if (targetRoleName == RoleName.ADMIN) {
            throw new IllegalArgumentException("Public registration for ROLE_ADMIN is not allowed");
        }

        Role role = roleRepository.findByName(targetRoleName)
                .orElseThrow(() -> new IllegalStateException("Role not found in database: " + targetRoleName));

        AccountStatus initialStatus = (targetRoleName == RoleName.SHELTER || targetRoleName == RoleName.VET)
                ? AccountStatus.PENDING_VERIFICATION
                : AccountStatus.ACTIVE;

        User user = User.builder()
                .fullName(request.getFullName().trim())
                .email(email)
                .passwordHash(passwordEncoder.encode(request.getPassword()))
                .phone(request.getPhone())
                .city(request.getCity())
                .status(initialStatus)
                .roles(Set.of(role))
                .build();

        User savedUser = userRepository.save(user);
        createProfileForRole(savedUser, targetRoleName, request);

        UserDetails userDetails = userDetailsService.loadUserByUsername(savedUser.getEmail());
        String token = jwtService.generateToken(userDetails);

        return AuthResponse.builder()
                .token(token)
                .tokenType("Bearer")
                .user(toUserResponse(savedUser))
                .build();
    }

    public AuthResponse login(LoginRequest request) {
        String email = request.getEmail().trim().toLowerCase();

        authenticationManager.authenticate(
                new UsernamePasswordAuthenticationToken(email, request.getPassword())
        );

        User user = userRepository.findByEmail(email)
                .orElseThrow(() -> new IllegalArgumentException("User not found with email: " + email));

        UserDetails userDetails = userDetailsService.loadUserByUsername(user.getEmail());
        String token = jwtService.generateToken(userDetails);

        return AuthResponse.builder()
                .token(token)
                .tokenType("Bearer")
                .user(toUserResponse(user))
                .build();
    }

    public UserResponse getCurrentUser(String email) {
        User user = userRepository.findByEmail(email.trim().toLowerCase())
                .orElseThrow(() -> new IllegalArgumentException("User not found with email: " + email));
        return toUserResponse(user);
    }

    private void createProfileForRole(User user, RoleName roleName, RegisterRequest request) {
        switch (roleName) {
            case ADOPTER -> adopterProfileRepository.save(AdopterProfile.builder()
                    .user(user)
                    .housingType(request.getHousingType())
                    .hasFencedYard(Boolean.TRUE.equals(request.getHasFencedYard()))
                    .hasOtherPets(Boolean.TRUE.equals(request.getHasOtherPets()))
                    .experienceNotes(request.getExperienceNotes())
                    .address(request.getAddress())
                    .build());

            case SHELTER -> shelterProfileRepository.save(ShelterProfile.builder()
                    .user(user)
                    .shelterName(request.getShelterName() != null && !request.getShelterName().isBlank()
                            ? request.getShelterName().trim()
                            : user.getFullName() + " Shelter")
                    .registrationNumber(request.getRegistrationNumber())
                    .address(request.getAddress())
                    .capacity(request.getCapacity())
                    .verified(false)
                    .build());

            case VOLUNTEER -> volunteerProfileRepository.save(VolunteerProfile.builder()
                    .user(user)
                    .serviceArea(request.getServiceArea() != null ? request.getServiceArea() : user.getCity())
                    .availability(request.getAvailability())
                    .skills(request.getSkills())
                    .completedRescues(0)
                    .build());

            case VET -> veterinarianProfileRepository.save(VeterinarianProfile.builder()
                    .user(user)
                    .licenseNumber(request.getLicenseNumber() != null && !request.getLicenseNumber().isBlank()
                            ? request.getLicenseNumber().trim()
                            : "PENDING-LICENSE")
                    .clinicName(request.getClinicName())
                    .specialization(request.getSpecialization())
                    .yearsOfExperience(request.getYearsOfExperience())
                    .verified(false)
                    .build());

            case ADMIN -> {
                // No separate role profile required
            }
        }
    }

    public UserResponse toUserResponse(User user) {
        List<String> roleNames = user.getRoles().stream()
                .map(role -> role.getName().name())
                .sorted()
                .toList();

        return UserResponse.builder()
                .id(user.getId())
                .fullName(user.getFullName())
                .email(user.getEmail())
                .phone(user.getPhone())
                .city(user.getCity())
                .avatarUrl(user.getAvatarUrl())
                .status(user.getStatus())
                .roles(roleNames)
                .createdAt(user.getCreatedAt())
                .build();
    }
}