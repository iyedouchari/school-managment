package com.school.management.matiere.dto;

import jakarta.validation.constraints.*;

public record MatiereDto(
    Long id,
    @NotBlank String code,
    @NotBlank String nom
) {}
