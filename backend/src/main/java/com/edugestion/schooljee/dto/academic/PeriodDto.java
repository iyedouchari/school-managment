package com.edugestion.schooljee.dto.academic;

public record PeriodDto(
    String id,
    String code,
    String label,
    String schoolYearId,
    String startDate,
    String endDate,
    String status,
    boolean isCurrent
) {}
