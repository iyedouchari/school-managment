package com.edugestion.schooljee.dto.academic;

import jakarta.validation.constraints.NotBlank;

public record LevelRequest(
    @NotBlank(message = "Le nom du niveau est obligatoire.")
    String name
) {}
