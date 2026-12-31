package com.school.management.eleve.dto;

import jakarta.validation.constraints.*;

public record EleveDto(
    Long id,
    @NotNull Long utilisateur,
    @NotBlank @Size(max=30) String matricule,
    @NotBlank @Size(max=100) String nom,
    @NotBlank @Size(max=100) String prenom,
    java.time.LocalDate dateNaissance,
    @Size(max=30) String telephone,
    @Size(max=500) String adresse
) {}
