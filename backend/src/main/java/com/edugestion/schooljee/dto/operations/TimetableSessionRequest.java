package com.edugestion.schooljee.dto.operations;

public record TimetableSessionRequest(
    Long affectationId,
    Long roomId,
    String className,
    String day,
    String slot,
    String subjectName,
    String teacherFull,
    String roomCode,
    String dateDebut,
    String dateFin,
    String typeSeance,
    Boolean highlighted
) {}
