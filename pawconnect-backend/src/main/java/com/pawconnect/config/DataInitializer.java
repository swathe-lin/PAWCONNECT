package com.pawconnect.config;

import com.pawconnect.entity.Role;
import com.pawconnect.entity.RoleName;
import com.pawconnect.repository.RoleRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.boot.CommandLineRunner;
import org.springframework.stereotype.Component;

import java.util.Map;

@Component
@RequiredArgsConstructor
public class DataInitializer implements CommandLineRunner {

    private final RoleRepository roleRepository;

    private static final Map<RoleName, String> ROLE_DESCRIPTIONS = Map.of(
            RoleName.ADMIN, "Platform administrator with full oversight",
            RoleName.ADOPTER, "Pet adopter looking to adopt or book care",
            RoleName.SHELTER, "Animal shelter managing pets and adoption applications",
            RoleName.VOLUNTEER, "Rescue volunteer handling rescue reports and field tasks",
            RoleName.VET, "Veterinarian managing appointments and medical/vaccination records"
    );

    @Override
    public void run(String... args) {
        for (RoleName roleName : RoleName.values()) {
            roleRepository.findByName(roleName).orElseGet(() ->
                    roleRepository.save(Role.builder()
                            .name(roleName)
                            .description(ROLE_DESCRIPTIONS.get(roleName))
                            .build())
            );
        }
    }
}