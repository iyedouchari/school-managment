package com.school.management.enseignant.dto;

import jakarta.validation.constraints.*;

public record EnseignantDto(
    Long id,
    @NotNull Long utilisateur,
    @NotBlank @Size(max=30) String matricule,
    @NotBlank @Size(max=100) String nom,
    @NotBlank @Size(max=100) String prenom,
    @Size(max=150) String specialite,
    @Size(max=30) String telephone,
    java.time.LocalDate dateEmbauche
) {}
