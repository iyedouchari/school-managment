package com.school.management.dashboard.dto;

import java.math.BigDecimal;

public record Overview(BigDecimal moyenne, int notes, long aSaisir, int presents, int absences,
                       int retards, long brouillons, long publies, long valides, int justifiees) {}
