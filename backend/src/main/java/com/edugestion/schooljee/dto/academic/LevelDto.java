package com.edugestion.schooljee.dto.academic;

public record LevelDto(
    String id,
    String code,
    String name,
    String description,
    long classCount,
    long studentCount,
    String status
) {}
