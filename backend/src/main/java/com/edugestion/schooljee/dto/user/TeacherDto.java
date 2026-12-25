package com.edugestion.schooljee.dto.user;

public record TeacherDto(
    String id,
    String utilisateurId,
    String code,
    String fullName,
    String specialty,
    int weeklyHours,
    String status,
    String email,
    String phone
) {}
