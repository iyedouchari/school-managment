package com.edugestion.schooljee.controller;

import com.edugestion.schooljee.repository.UtilisateurRepository;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;
import java.util.Map;

@RestController
@RequestMapping("/api/health")
public class HealthController {

    private final UtilisateurRepository utilisateurRepository;

    public HealthController(UtilisateurRepository utilisateurRepository) {
        this.utilisateurRepository = utilisateurRepository;
    }

    @GetMapping
    public ResponseEntity<Map<String, Object>> health() {
        try {
            long userCount = utilisateurRepository.count();
            return ResponseEntity.ok(Map.of("status", "UP", "users", userCount));
        } catch (Exception ex) {
            return ResponseEntity.status(HttpStatus.SERVICE_UNAVAILABLE)
                .body(Map.of("status", "DOWN", "error", "Database connection unavailable"));
        }
    }
}
