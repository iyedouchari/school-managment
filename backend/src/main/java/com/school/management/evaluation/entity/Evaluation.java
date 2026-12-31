package com.school.management.evaluation.entity;

import com.school.management.common.entity.Row;
import jakarta.persistence.*;
import java.math.*;
import java.time.*;

@Entity
@Table(name="EVALUATION")
public class Evaluation extends Row {
    @org.hibernate.annotations.JdbcTypeCode(java.sql.Types.NUMERIC)
    @Column(name="AFFECTATION_ID", nullable=false) public Long affectation;
    @org.hibernate.annotations.JdbcTypeCode(java.sql.Types.NUMERIC)
    @Column(name="PERIODE_ID", nullable=false) public Long periode;
    @Column(name="TITRE", nullable=false, length=150) public String titre;
    @Column(name="TYPE_EVALUATION", length=30) public String type;
    @org.hibernate.annotations.JdbcTypeCode(java.sql.Types.TIMESTAMP)
    @Column(name="DATE_EVALUATION") public LocalDate jour;
    @Column(name="COEFFICIENT", nullable=false, precision=14, scale=4) public BigDecimal coefficient;
    @Column(name="BAREME", nullable=false, precision=14, scale=4) public BigDecimal bareme;
}
