package com.edugestion.schooljee.config;

import com.edugestion.schooljee.entity.Utilisateur;
import com.edugestion.schooljee.repository.UtilisateurRepository;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.boot.CommandLineRunner;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Component;
import org.springframework.transaction.annotation.Transactional;

/**
 * Creates the initial ADMIN user in UTILISATEUR on startup if no ADMIN exists yet,
 * using the application's BCryptPasswordEncoder as required by Schema V2 documentation.
 */
@Component
public class AdminBootstrapRunner implements CommandLineRunner {

    private static final Logger log = LoggerFactory.getLogger(AdminBootstrapRunner.class);

    private final UtilisateurRepository utilisateurRepository;
    private final PasswordEncoder passwordEncoder;

    @Value("${app.bootstrap.admin.enabled:true}")
    private boolean enabled;

    @Value("${app.bootstrap.admin.email:marie.dupont@lycee.fr}")
    private String adminEmail;

    @Value("${app.bootstrap.admin.password:Admin123!}")
    private String adminPassword;

    public AdminBootstrapRunner(
        UtilisateurRepository utilisateurRepository,
        PasswordEncoder passwordEncoder
    ) {
        this.utilisateurRepository = utilisateurRepository;
        this.passwordEncoder = passwordEncoder;
    }

    @Override
    @Transactional
    public void run(String... args) {
        if (!enabled) {
            return;
        }
        if (utilisateurRepository.existsByRole("ADMIN")) {
            return;
        }
        if (utilisateurRepository.existsByEmailIgnoreCase(adminEmail)) {
            return;
        }

        Utilisateur admin = new Utilisateur();
        admin.setEmail(adminEmail.trim().toLowerCase());
        admin.setPasswordHash(passwordEncoder.encode(adminPassword));
        admin.setRole("ADMIN");
        admin.setActif("O");
        utilisateurRepository.save(admin);
        log.info("Initial ADMIN account bootstrapped: {}", admin.getEmail());
    }
}
