package com.edugestion.schooljee.dto.auth;

import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Pattern;
import jakarta.validation.constraints.Size;

public record RegisterRequest(
    @NotBlank(message = "Le nom est obligatoire.")
    String lastName,
    @NotBlank(message = "Le prénom est obligatoire.")
    String firstName,
    @NotBlank(message = "L'adresse email est obligatoire.")
    @Email(message = "Adresse email invalide.")
    String email,
    @NotBlank(message = "Le rôle est obligatoire.")
    @Pattern(regexp = "ELEVE|ENSEIGNANT", message = "Le rôle demandé doit être ELEVE ou ENSEIGNANT.")
    String role,
    @NotBlank(message = "Le mot de passe est obligatoire.")
    @Size(min = 8, message = "Le mot de passe doit contenir au moins 8 caractères.")
    String password
) {}
