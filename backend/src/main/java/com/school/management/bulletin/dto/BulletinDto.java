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
    @NotBlank @Size(max=20) String statut,
    String snapshot,
    @Size(max=1000) String appreciation,
    LocalDate publication,
    @com.fasterxml.jackson.annotation.JsonProperty(access=com.fasterxml.jackson.annotation.JsonProperty.Access.READ_ONLY) LocalDateTime dateGeneration
) {}
