package com.school.management.enseignant.dto;

import jakarta.validation.constraints.*;

public record EnseignantDto(
    Long id,
    @NotNull Long utilisateur,
    @NotBlank String matricule,
    @NotBlank String nom,
    @NotBlank String prenom,
    @NotBlank String specialite
) {}
