package com.school.management.filiere.dto;

import jakarta.validation.constraints.*;

public record FiliereDto(
    Long id,
    @NotBlank @Size(max=100) String nom,
    @Size(max=500) String description
) {}
