package com.school.management.ressource.dto;

import java.time.*;
import jakarta.validation.constraints.*;

public record RessourceDto(
    Long id,
    @NotNull Long affectation,
    @NotBlank @Size(max=200) String titre,
    @NotBlank @Size(max=30) String type,
    @Size(max=20) String modeDevoir,
    @com.fasterxml.jackson.annotation.JsonAlias("description") @Size(max=1000) String consignes,
    LocalDate echeance,
    @com.fasterxml.jackson.annotation.JsonProperty(access=com.fasterxml.jackson.annotation.JsonProperty.Access.WRITE_ONLY) @Size(max=6666668) String fichier,
    Boolean document,
    @Size(max=1000) String fichierUrl,
    @com.fasterxml.jackson.annotation.JsonProperty(access=com.fasterxml.jackson.annotation.JsonProperty.Access.READ_ONLY) LocalDateTime dateAjout
) {}
