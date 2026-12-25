package com.edugestion.schooljee.dto.academic;

import jakarta.validation.constraints.NotBlank;

public record SchoolYearRequest(
    @NotBlank(message = "Le libellé de l'année scolaire est obligatoire.")
    String label,
    @NotBlank(message = "La date de début est obligatoire.")
    String startDate,
    @NotBlank(message = "La date de fin est obligatoire.")
    String endDate,
    boolean isCurrent
) {}
