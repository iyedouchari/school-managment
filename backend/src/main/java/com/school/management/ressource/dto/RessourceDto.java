package com.school.management.ressource.dto;

import java.time.*;
import jakarta.validation.constraints.*;

public record RessourceDto(
    Long id,
    @NotNull Long affectation,
    @NotBlank String titre,
    @NotBlank String type,
    String consignes,
    LocalDate echeance,
    @com.fasterxml.jackson.annotation.JsonProperty(access=com.fasterxml.jackson.annotation.JsonProperty.Access.WRITE_ONLY) String fichier,
    Boolean document
) {}
