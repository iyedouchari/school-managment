package com.edugestion.schooljee.dto.operations;

public record TimetableSessionDto(
    String id,
    String affectationId,
    String roomId,
    String className,
    String day,
    String slot,
    String subjectName,
    String teacherShort,
    String teacherFull,
    String roomCode,
    String dateDebut,
    String dateFin,
    String typeSeance,
    boolean highlighted
) {}
