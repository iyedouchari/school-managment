package com.school.management.dashboard.dto;

import java.math.*;

public record Subject(String nom,String enseignant,BigDecimal coefficient,BigDecimal moyenne,BigDecimal classe,
                   BigDecimal minimum,BigDecimal maximum,String commentaire) {}
