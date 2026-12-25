package com.edugestion.schooljee.dto.operations;

import jakarta.validation.constraints.NotBlank;

public record EnrollmentRequest(
    Long studentId,
    @NotBlank(message = "Le nom de l'élève est obligatoire.")
    String studentName,
    Long classId,
    @NotBlank(message = "La classe demandée est obligatoire.")
    String requestedClass,
    Long schoolYearId,
    String birthDate,
    String guardianContact,
    String status
) {}
