package com.edugestion.schooljee.dto.academic;

import jakarta.validation.constraints.NotBlank;

public record TrackRequest(
    @NotBlank(message = "L'intitulé de la filière est obligatoire.")
    String name,
    String description
) {}
