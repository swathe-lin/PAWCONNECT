package com.pawconnect.security;

import com.pawconnect.entity.AccountStatus;
import com.pawconnect.entity.User;
import com.pawconnect.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.security.core.GrantedAuthority;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.security.core.userdetails.UserDetailsService;
import org.springframework.security.core.userdetails.UsernameNotFoundException;
import org.springframework.stereotype.Service;

import java.util.List;

@Service
@RequiredArgsConstructor
public class CustomUserDetailsService implements UserDetailsService {

    private final UserRepository userRepository;

    @Override
    public UserDetails loadUserByUsername(String email) throws UsernameNotFoundException {
        User user = userRepository.findByEmail(email.trim().toLowerCase())
                .orElseThrow(() -> new UsernameNotFoundException("User not found with email: " + email));

        boolean enabled = user.getStatus() == AccountStatus.ACTIVE || user.getStatus() == AccountStatus.PENDING_VERIFICATION;
        boolean accountNonLocked = user.getStatus() != AccountStatus.SUSPENDED;

        List<GrantedAuthority> authorities = user.getRoles().stream()
                .map(role -> role.getName().toAuthority())
                .toList();

        return new org.springframework.security.core.userdetails.User(
                user.getEmail(),
                user.getPasswordHash(),
                enabled,
                true,
                true,
                accountNonLocked,
                authorities
        );
    }
}