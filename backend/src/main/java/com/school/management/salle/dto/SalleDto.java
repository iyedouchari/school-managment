package com.school.management.salle.dto;

import jakarta.validation.constraints.*;

public record SalleDto(
    Long id,
    @NotBlank @Size(max=30) String numero,
    @NotNull @Positive Integer capacite,
    @Size(max=50) String type
) {}
