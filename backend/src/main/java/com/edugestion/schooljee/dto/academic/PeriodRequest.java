package com.edugestion.schooljee.dto.academic;

import jakarta.validation.constraints.NotBlank;

public record PeriodRequest(
    Long schoolYearId,
    @NotBlank(message = "Le nom de la période est obligatoire.")
    String label,
    @NotBlank(message = "La date de début est obligatoire.")
    String startDate,
    @NotBlank(message = "La date de fin est obligatoire.")
    String endDate
) {}
