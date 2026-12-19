package com.school.management.anneescolaire.dto;

import java.time.*;
import jakarta.validation.constraints.*;

public record AnneeDto(
    Long id,
    @NotBlank String libelle,
    @NotNull LocalDate debut,
    @NotNull LocalDate fin,
    @NotNull Boolean cloture
) {}
