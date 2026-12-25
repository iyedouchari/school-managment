package com.edugestion.schooljee.dto.academic;

public record RoomDto(
    String id,
    String code,
    String building,
    String type,
    Integer capacity,
    String unitLabel,
    String status
) {}
