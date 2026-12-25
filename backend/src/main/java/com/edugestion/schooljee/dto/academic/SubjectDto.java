package com.edugestion.schooljee.dto.academic;

public record SubjectDto(
    String id,
    String code,
    String name,
    String description,
    int coefficient,
    int weeklyHours,
    long teacherCount
) {}
