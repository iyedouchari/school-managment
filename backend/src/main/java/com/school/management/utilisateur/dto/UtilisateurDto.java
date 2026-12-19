package com.school.management.utilisateur.dto;

import jakarta.validation.constraints.*;

public record UtilisateurDto(
    Long id,
    @NotBlank String email,
    @NotBlank String role,
    @NotNull Boolean actif,
    @com.fasterxml.jackson.annotation.JsonProperty(access=com.fasterxml.jackson.annotation.JsonProperty.Access.WRITE_ONLY) String password
) {}
