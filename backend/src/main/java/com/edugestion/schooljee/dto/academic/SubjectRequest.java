package com.edugestion.schooljee.dto.academic;

import jakarta.validation.constraints.NotBlank;

public record SubjectRequest(
    @NotBlank(message = "Le code matière est obligatoire.")
    String code,
    @NotBlank(message = "L'intitulé de la matière est obligatoire.")
    String name,
    String description
) {}
