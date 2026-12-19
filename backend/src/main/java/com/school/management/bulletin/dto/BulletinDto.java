package com.school.management.bulletin.dto;

import java.math.*;
import java.time.*;
import jakarta.validation.constraints.*;

public record BulletinDto(
    Long id,
    @NotNull Long inscription,
    @NotNull Long periode,
    BigDecimal moyenne,
    String details,
    @NotBlank String statut,
    String snapshot,
    String appreciation,
    LocalDate publication
) {}
