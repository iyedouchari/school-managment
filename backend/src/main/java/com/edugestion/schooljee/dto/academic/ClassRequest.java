package com.edugestion.schooljee.dto.academic;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Positive;

public record ClassRequest(
    @NotBlank(message = "Le nom de la classe est obligatoire.")
    String name,
    Long schoolYearId,
    @NotBlank(message = "Le niveau est obligatoire.")
    String level,
    String track,
    @Positive(message = "La capacité doit être strictement positive.")
    Integer capacity
) {}
