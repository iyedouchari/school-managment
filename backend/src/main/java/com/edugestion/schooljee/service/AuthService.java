package com.edugestion.schooljee.service;

import com.edugestion.schooljee.config.ApiException;
import com.edugestion.schooljee.dto.auth.*;
import com.edugestion.schooljee.entity.Eleve;
import com.edugestion.schooljee.entity.Enseignant;
import com.edugestion.schooljee.entity.Utilisateur;
import com.edugestion.schooljee.repository.EleveRepository;
import com.edugestion.schooljee.repository.EnseignantRepository;
import com.edugestion.schooljee.repository.UtilisateurRepository;
import com.edugestion.schooljee.security.JwtService;
import org.springframework.http.HttpStatus;
import org.springframework.security.authentication.AuthenticationManager;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import java.time.LocalDate;
import java.util.UUID;

@Service
public class AuthService {

    private final UtilisateurRepository utilisateurRepository;
    private final EleveRepository eleveRepository;
    private final EnseignantRepository enseignantRepository;
    private final PasswordEncoder passwordEncoder;
    private final AuthenticationManager authenticationManager;
    private final JwtService jwtService;

    public AuthService(
        UtilisateurRepository utilisateurRepository,
        EleveRepository eleveRepository,
        EnseignantRepository enseignantRepository,
        PasswordEncoder passwordEncoder,
        AuthenticationManager authenticationManager,
        JwtService jwtService
    ) {
        this.utilisateurRepository = utilisateurRepository;
        this.eleveRepository = eleveRepository;
        this.enseignantRepository = enseignantRepository;
        this.passwordEncoder = passwordEncoder;
        this.authenticationManager = authenticationManager;
        this.jwtService = jwtService;
    }

    public AuthResponse login(LoginRequest request) {
        String email = request.email().trim().toLowerCase();
        authenticationManager.authenticate(
            new UsernamePasswordAuthenticationToken(email, request.password())
        );

        Utilisateur user = utilisateurRepository.findByEmailIgnoreCase(email)
            .orElseThrow(() -> new ApiException(HttpStatus.UNAUTHORIZED, "Identifiants invalides."));

        String token = jwtService.generateToken(user.getId(), user.getEmail(), user.getRole());
        return new AuthResponse(token, toProfileDto(user));
    }

    @Transactional
    public UserProfileDto register(RegisterRequest request) {
        String email = request.email().trim().toLowerCase();
        if (utilisateurRepository.existsByEmailIgnoreCase(email)) {
            throw new ApiException(HttpStatus.CONFLICT, "Un compte existe déjà avec cette adresse email.");
        }

        Utilisateur user = new Utilisateur();
        user.setEmail(email);
        user.setPasswordHash(passwordEncoder.encode(request.password()));
        user.setRole(request.role());
        // New self-registration accounts start inactive until validated by administration
        user.setActif("N");
        Utilisateur saved = utilisateurRepository.save(user);

        if ("ELEVE".equals(request.role())) {
            Eleve eleve = new Eleve();
            eleve.setUtilisateur(saved);
            eleve.setMatricule(generateMatricule("EL"));
            eleve.setNom(request.lastName().trim());
            eleve.setPrenom(request.firstName().trim());
            eleveRepository.save(eleve);
        } else if ("ENSEIGNANT".equals(request.role())) {
            Enseignant enseignant = new Enseignant();
            enseignant.setUtilisateur(saved);
            enseignant.setMatricule(generateMatricule("ENS"));
            enseignant.setNom(request.lastName().trim());
            enseignant.setPrenom(request.firstName().trim());
            enseignant.setDateEmbauche(LocalDate.now());
            enseignantRepository.save(enseignant);
        }

        return toProfileDto(saved);
    }

    public UserProfileDto getCurrentProfile(String email) {
        Utilisateur user = utilisateurRepository.findByEmailIgnoreCase(email)
            .orElseThrow(() -> new ApiException(HttpStatus.NOT_FOUND, "Compte introuvable."));
        return toProfileDto(user);
    }

    @Transactional
    public void resetPassword(ResetPasswordRequest request) {
        Utilisateur user = utilisateurRepository.findByEmailIgnoreCase(request.email().trim())
            .orElseThrow(() -> new ApiException(HttpStatus.NOT_FOUND, "Aucun compte associé à cet email."));
        user.setPasswordHash(passwordEncoder.encode(request.newPassword()));
        utilisateurRepository.save(user);
    }

    @Transactional
    public void changePassword(String email, ChangePasswordRequest request) {
        Utilisateur user = utilisateurRepository.findByEmailIgnoreCase(email)
            .orElseThrow(() -> new ApiException(HttpStatus.NOT_FOUND, "Compte introuvable."));

        if (!passwordEncoder.matches(request.currentPassword(), user.getPasswordHash())) {
            throw new ApiException(HttpStatus.BAD_REQUEST, "Le mot de passe actuel est incorrect.");
        }

        user.setPasswordHash(passwordEncoder.encode(request.newPassword()));
        utilisateurRepository.save(user);
    }

    public UserProfileDto toProfileDto(Utilisateur user) {
        String firstName = "Admin";
        String lastName = "EduGestion";
        String roleLabel = "Administrateur";

        if ("ELEVE".equals(user.getRole())) {
            Eleve eleve = eleveRepository.findByUtilisateurId(user.getId()).orElse(null);
            if (eleve != null) {
                firstName = eleve.getPrenom();
                lastName = eleve.getNom();
            } else {
                firstName = "Élève";
                lastName = "EduGestion";
            }
            roleLabel = "Élève";
        } else if ("ENSEIGNANT".equals(user.getRole())) {
            Enseignant ens = enseignantRepository.findByUtilisateurId(user.getId()).orElse(null);
            if (ens != null) {
                firstName = ens.getPrenom();
                lastName = ens.getNom();
                roleLabel = ens.getSpecialite() != null
                    ? "Enseignant — " + ens.getSpecialite()
                    : "Enseignant";
            } else {
                firstName = "Enseignant";
                lastName = "EduGestion";
                roleLabel = "Enseignant";
            }
        } else if ("ADMIN".equals(user.getRole())) {
            String local = user.getEmail().split("@")[0];
            String[] parts = local.split("[._-]+");
            if (parts.length >= 2) {
                firstName = capitalize(parts[0]);
                lastName = capitalize(parts[1]);
            }
            roleLabel = "Administrateur";
        }

        return new UserProfileDto(
            String.valueOf(user.getId()),
            firstName,
            lastName,
            user.getEmail(),
            user.getRole(),
            roleLabel,
            user.isActif() ? "ACTIVE" : "PENDING"
        );
    }

    private String generateMatricule(String prefix) {
        String shortHex = UUID.randomUUID().toString().substring(0, 6).toUpperCase();
        return prefix + "-2026-" + shortHex;
    }

    private String capitalize(String word) {
        if (word == null || word.isEmpty()) return "";
        return Character.toUpperCase(word.charAt(0)) + word.substring(1).toLowerCase();
    }
}
