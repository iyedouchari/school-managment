package com.edugestion.schooljee.dto.user;

public record StudentDto(
    String id,
    String utilisateurId,
    String matricule,
    String fullName,
    String className,
    String level,
    String birthDate,
    String status,
    String email,
    String guardianPhone,
    String address
) {}
