package com.school.management.filiere.dto;

import jakarta.validation.constraints.*;

public record FiliereDto(
    Long id,
    @NotBlank String nom
) {}
