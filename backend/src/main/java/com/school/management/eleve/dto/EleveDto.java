package com.school.management.eleve.dto;

import jakarta.validation.constraints.*;

public record EleveDto(
    Long id,
    @NotNull Long utilisateur,
    @NotBlank String matricule,
    @NotBlank String nom,
    @NotBlank String prenom
) {}
