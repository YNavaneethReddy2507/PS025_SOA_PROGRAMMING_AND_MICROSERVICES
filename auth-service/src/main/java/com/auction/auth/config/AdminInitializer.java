package com.auction.auth.config;

import com.auction.auth.entity.Role;
import com.auction.auth.entity.User;
import com.auction.auth.repository.UserRepository;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.boot.CommandLineRunner;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Component;

@Component
public class AdminInitializer implements CommandLineRunner {

    private static final Logger log = LoggerFactory.getLogger(AdminInitializer.class);

    private static final String ADMIN_USERNAME = "NavaneethReddyYadamakanti";
    private static final String ADMIN_EMAIL = "navaneeth.admin@bidvelocity.in";
    private static final String ADMIN_PASSWORD = "Nani@2507";

    private final UserRepository userRepository;
    private final PasswordEncoder passwordEncoder;

    public AdminInitializer(UserRepository userRepository, PasswordEncoder passwordEncoder) {
        this.userRepository = userRepository;
        this.passwordEncoder = passwordEncoder;
    }

    @Override
    public void run(String... args) {
        try {
            User admin = userRepository.findByUsername(ADMIN_USERNAME).orElse(null);
            if (admin == null) {
                admin = User.builder()
                        .username(ADMIN_USERNAME)
                        .email(ADMIN_EMAIL)
                        .password(passwordEncoder.encode(ADMIN_PASSWORD))
                        .role(Role.ADMIN)
                        .build();
                userRepository.save(admin);
                log.info("Bootstrapped default ADMIN account: {}", ADMIN_USERNAME);
            } else {
                boolean updated = false;
                if (admin.getRole() != Role.ADMIN) {
                    admin.setRole(Role.ADMIN);
                    updated = true;
                }
                if (!passwordEncoder.matches(ADMIN_PASSWORD, admin.getPassword())) {
                    admin.setPassword(passwordEncoder.encode(ADMIN_PASSWORD));
                    updated = true;
                }
                if (updated) {
                    userRepository.save(admin);
                    log.info("Synchronized ADMIN credentials for {}", ADMIN_USERNAME);
                }
            }
        } catch (Exception e) {
            log.warn("Admin bootstrap check skipped or failed: {}", e.getMessage());
        }
    }
}
