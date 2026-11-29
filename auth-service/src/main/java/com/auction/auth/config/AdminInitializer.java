package com.auction.auth.config;

import com.auction.auth.entity.Role;
import com.auction.auth.entity.User;
import com.auction.auth.repository.UserRepository;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.boot.CommandLineRunner;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Component;

@Component
public class AdminInitializer implements CommandLineRunner {

    private static final Logger log = LoggerFactory.getLogger(AdminInitializer.class);

    private final UserRepository userRepository;
    private final PasswordEncoder passwordEncoder;
    private final String adminUsername;
    private final String adminEmail;
    private final String adminPassword;
    private final boolean syncPassword;

    public AdminInitializer(
            UserRepository userRepository,
            PasswordEncoder passwordEncoder,
            @Value("${app.admin.username:}") String adminUsername,
            @Value("${app.admin.email:}") String adminEmail,
            @Value("${app.admin.password:}") String adminPassword,
            @Value("${app.admin.sync-password:false}") boolean syncPassword) {
        this.userRepository = userRepository;
        this.passwordEncoder = passwordEncoder;
        this.adminUsername = adminUsername != null ? adminUsername.trim() : "";
        this.adminEmail = adminEmail != null ? adminEmail.trim().toLowerCase() : "";
        this.adminPassword = adminPassword != null ? adminPassword : "";
        this.syncPassword = syncPassword;
    }

    @Override
    public void run(String... args) {
        if (adminUsername.isEmpty() || adminEmail.isEmpty() || adminPassword.isEmpty()) {
            log.info("AdminInitializer skipped: app.admin credentials not configured in environment.");
            return;
        }
        try {
            User admin = userRepository.findByUsername(adminUsername).orElse(null);
            if (admin == null) {
                admin = User.builder()
                        .username(adminUsername)
                        .email(adminEmail)
                        .password(passwordEncoder.encode(adminPassword))
                        .role(Role.ADMIN)
                        .build();
                userRepository.save(admin);
                log.info("Bootstrapped configured ADMIN account.");
            } else {
                boolean updated = false;
                if (admin.getRole() != Role.ADMIN) {
                    admin.setRole(Role.ADMIN);
                    updated = true;
                }
                if (syncPassword && !passwordEncoder.matches(adminPassword, admin.getPassword())) {
                    admin.setPassword(passwordEncoder.encode(adminPassword));
                    updated = true;
                }
                if (updated) {
                    userRepository.save(admin);
                    log.info("Synchronized ADMIN account privileges.");
                }
            }
        } catch (Exception e) {
            log.warn("Admin bootstrap check skipped or failed: {}", e.getMessage());
        }
    }
}
