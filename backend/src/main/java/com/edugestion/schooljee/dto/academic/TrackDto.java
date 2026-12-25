package com.edugestion.schooljee.dto.academic;

import java.util.List;

public record TrackDto(
    String id,
    String code,
    String name,
    String description,
    List<String> levels,
    long classCount,
    String status
) {}
