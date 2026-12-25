package com.edugestion.schooljee.dto.user;

import jakarta.validation.constraints.NotBlank;

public record TeacherRequest(
    @NotBlank(message = "Le code enseignant est obligatoire.")
    String code,
    @NotBlank(message = "Le nom complet est obligatoire.")
    String fullName,
    String specialty,
    Integer weeklyHours,
    String status,
    String email,
    String phone
) {}
