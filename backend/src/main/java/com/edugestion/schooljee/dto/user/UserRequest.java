package com.edugestion.schooljee.dto.user;

import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Pattern;

public record UserRequest(
    @NotBlank(message = "Le nom complet est obligatoire.")
    String fullName,
    @NotBlank(message = "L'email est obligatoire.")
    @Email(message = "Format d'email invalide.")
    String email,
    @NotBlank(message = "Le rôle est obligatoire.")
    @Pattern(regexp = "ADMIN|ENSEIGNANT|ELEVE", message = "Rôle invalide.")
    String role,
    String status,
    String password
) {}
