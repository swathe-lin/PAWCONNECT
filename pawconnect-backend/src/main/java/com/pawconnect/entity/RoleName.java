package com.pawconnect.entity;

import org.springframework.security.core.GrantedAuthority;
import org.springframework.security.core.authority.SimpleGrantedAuthority;

public enum RoleName {
    ADMIN,
    ADOPTER,
    SHELTER,
    VOLUNTEER,
    VET;

    public String asAuthority() {
        return name().startsWith("ROLE_") ? name() : "ROLE_" + name();
    }

    public GrantedAuthority toAuthority() {
        return new SimpleGrantedAuthority(asAuthority());
    }
}