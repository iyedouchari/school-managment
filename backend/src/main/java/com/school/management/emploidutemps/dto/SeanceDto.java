package com.school.management.emploidutemps.dto;

import java.time.*;
import jakarta.validation.constraints.*;

public record SeanceDto(
    Long id,
    @NotNull Long affectation,
    @NotNull Long salle,
    @NotNull LocalDateTime debut,
    @NotNull LocalDateTime fin,
    @NotNull Boolean annulee,
    @Size(max=30) String type
) {}
