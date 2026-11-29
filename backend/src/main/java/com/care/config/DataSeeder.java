package com.care.config;

import com.care.domain.AppUser;
import com.care.domain.Enums.Role;
import com.care.repo.UserRepository;
import lombok.RequiredArgsConstructor;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.boot.CommandLineRunner;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Component;

@Component
@RequiredArgsConstructor
public class DataSeeder implements CommandLineRunner {
    private static final Logger log = LoggerFactory.getLogger(DataSeeder.class);
    private final UserRepository users;
    private final PasswordEncoder encoder;
    @Value("${care.admin.username}") String adminUser;
    @Value("${care.admin.password}") String adminPass;

    @Override
    public void run(String... args) {
        seedUser(adminUser, adminPass, Role.ADMIN);
        seedUser("investigator", "Investigator!2026", Role.INVESTIGATOR);
        seedUser("analyst", "Analyst!2026", Role.ANALYST);
        seedUser("grc_manager", "GrcManager!2026", Role.GRC_MANAGER);
        log.info("CARE RBAC initialized: 4 active roles (ADMIN, INVESTIGATOR, ANALYST, GRC_MANAGER).");
    }

    private void seedUser(String username, String rawPassword, Role role) {
        AppUser u = users.findByUsername(username).orElseGet(() -> {
            AppUser newUser = new AppUser();
            newUser.setUsername(username);
            return newUser;
        });
        u.setPasswordHash(encoder.encode(rawPassword));
        u.setRole(role);
        u.setEnabled(true);
        users.save(u);
        log.info("Seeded/Verified RBAC user '{}' with role {}", username, role);
    }
}
