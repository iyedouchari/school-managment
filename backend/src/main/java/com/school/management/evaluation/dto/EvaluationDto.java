package com.school.management.evaluation.dto;

import java.math.*;
import java.time.*;
import jakarta.validation.constraints.*;

public record EvaluationDto(
    Long id,
    @NotNull Long affectation,
    @NotNull Long periode,
    @NotBlank @Size(max=150) String titre,
    @NotBlank @Size(max=30) String type,
    @NotNull LocalDate jour,
    @NotNull @Positive @Digits(integer=10,fraction=4) BigDecimal coefficient,
    @NotNull @Positive @Digits(integer=10,fraction=4) BigDecimal bareme
) {}
