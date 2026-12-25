package com.edugestion.schooljee.dto.academic;

public record ClassDto(
    String id,
    String name,
    String schoolYearId,
    String schoolYearLabel,
    String level,
    String track,
    long enrolled,
    Integer capacity,
    String homeroomTeacher
) {}
