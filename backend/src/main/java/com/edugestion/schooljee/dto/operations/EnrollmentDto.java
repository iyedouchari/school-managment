package com.edugestion.schooljee.dto.operations;

public record EnrollmentDto(
    String id,
    String dossierNumber,
    String studentId,
    String studentName,
    String classId,
    String requestedClass,
    String schoolYearId,
    String submittedDate,
    String status,
    String rawStatus,
    String birthDate,
    String guardianContact,
    String notes
) {}
