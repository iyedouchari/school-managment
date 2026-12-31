package com.school.management.utilisateur.dto;

import jakarta.validation.constraints.*;

public record UtilisateurDto(
    Long id,
    @NotBlank @Size(max=254) String email,
    @NotBlank @Size(max=20) String role,
    @NotNull Boolean actif,
    @com.fasterxml.jackson.annotation.JsonProperty(access=com.fasterxml.jackson.annotation.JsonProperty.Access.WRITE_ONLY) String password,
    @Size(max=100) String prenom,
    @Size(max=100) String nom
) {}
