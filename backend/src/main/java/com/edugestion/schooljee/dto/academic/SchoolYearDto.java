package com.edugestion.schooljee.dto.academic;

public record SchoolYearDto(
    String id,
    String label,
    String startDate,
    String endDate,
    String status,
    boolean isCurrent
) {}
