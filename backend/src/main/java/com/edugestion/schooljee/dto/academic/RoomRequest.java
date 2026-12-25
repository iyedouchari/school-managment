package com.edugestion.schooljee.dto.academic;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Positive;

public record RoomRequest(
    @NotBlank(message = "Le numéro de salle est obligatoire.")
    String code,
    String type,
    @NotNull(message = "La capacité est obligatoire.")
    @Positive(message = "La capacité doit être strictement positive.")
    Integer capacity
) {}
