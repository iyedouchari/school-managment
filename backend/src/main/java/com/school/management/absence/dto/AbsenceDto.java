package com.school.management.absence.dto;

import jakarta.validation.constraints.*;

public record AbsenceDto(
    Long id,
    @NotNull Long seance,
    @NotNull Long inscription,
    @NotBlank String statut,
    String justification
) {}
