package com.edugestion.schooljee.dto.user;

import jakarta.validation.constraints.NotBlank;

public record StudentRequest(
    @NotBlank(message = "Le matricule est obligatoire.")
    String matricule,
    @NotBlank(message = "Le nom complet est obligatoire.")
    String fullName,
    String className,
    String birthDate,
    String status,
    String email,
    String guardianPhone,
    String address
) {}
