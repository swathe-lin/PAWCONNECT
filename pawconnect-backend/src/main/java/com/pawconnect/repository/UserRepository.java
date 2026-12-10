package com.pawconnect.repository;

import com.pawconnect.entity.AccountStatus;
import com.pawconnect.entity.User;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.Optional;

public interface UserRepository extends JpaRepository<User, Long> {
    Optional<User> findByEmail(String email);
    boolean existsByEmail(String email);
    List<User> findByStatus(AccountStatus status);
    List<User> findByCityIgnoreCase(String city);
}