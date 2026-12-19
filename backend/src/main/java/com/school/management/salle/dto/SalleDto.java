package com.school.management.salle.dto;

import jakarta.validation.constraints.*;

public record SalleDto(
    Long id,
    @NotBlank String numero,
    @NotNull @Positive Integer capacite
) {}
