package com.school.management.classe.dto;

import jakarta.validation.constraints.*;

public record ClasseDto(
    Long id,
    @NotNull Long annee,
    @NotNull Long niveau,
    Long filiere,
    @NotBlank @Size(max=100) String nom,
    @Positive Integer capacite
) {}
