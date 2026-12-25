package com.edugestion.schooljee.dto.operations;

import java.math.BigDecimal;

public record AssignmentDto(
    String id,
    String teacherId,
    String teacherName,
    String subjectId,
    String subjectName,
    String classId,
    String className,
    BigDecimal coefficient,
    int weeklyHours,
    String role
) {}
