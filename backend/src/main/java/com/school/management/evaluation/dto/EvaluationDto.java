package com.school.management.evaluation.dto;

import java.math.*;
import java.time.*;
import jakarta.validation.constraints.*;

public record EvaluationDto(
    Long id,
    @NotNull Long affectation,
    @NotNull Long periode,
    @NotBlank String titre,
    @NotBlank String type,
    @NotNull LocalDate jour,
    @NotNull @Positive BigDecimal coefficient,
    @NotNull @Positive BigDecimal bareme
) {}
