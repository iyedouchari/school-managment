package com.school.management.matiere.dto;

import jakarta.validation.constraints.*;

public record MatiereDto(
    Long id,
    @NotBlank @Size(max=30) String code,
    @NotBlank @Size(max=120) String nom,
    @Size(max=500) String description
) {}
