package com.school.management.affectation.dto;

import java.math.*;
import jakarta.validation.constraints.*;

public record AffectationDto(
    Long id,
    @NotNull Long enseignant,
    @NotNull Long classe,
    @NotNull Long matiere,
    @NotNull @Positive BigDecimal coefficient
) {}
