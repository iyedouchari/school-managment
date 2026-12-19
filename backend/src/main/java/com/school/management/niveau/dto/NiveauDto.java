package com.school.management.niveau.dto;

import jakarta.validation.constraints.*;

public record NiveauDto(
    Long id,
    @NotBlank String nom
) {}
