package com.edugestion.schooljee.dto.operations;

import java.math.BigDecimal;

public record AssignmentRequest(
    Long teacherId,
    String teacherName,
    Long classId,
    String className,
    Long subjectId,
    String subjectName,
    BigDecimal coefficient,
    Integer weeklyHours,
    String role
) {}
