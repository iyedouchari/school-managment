package com.school.management.periode.dto;

import java.time.*;
import jakarta.validation.constraints.*;

public record PeriodeDto(
    Long id,
    @NotNull Long annee,
    @NotBlank @Size(max=50) String nom,
    @NotNull LocalDate debut,
    @NotNull LocalDate fin,
    @NotNull Boolean cloture
) {}
