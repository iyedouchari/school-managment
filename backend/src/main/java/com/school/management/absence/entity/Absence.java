package com.school.management.absence.entity;

import com.school.management.common.entity.Row;
import jakarta.persistence.*;

@Entity
@Table(name="ABSENCE")
public class Absence extends Row {
    @org.hibernate.annotations.JdbcTypeCode(java.sql.Types.NUMERIC)
    @Column(name="SEANCE_ID", nullable=false) public Long seance;
    @org.hibernate.annotations.JdbcTypeCode(java.sql.Types.NUMERIC)
    @Column(name="INSCRIPTION_ID", nullable=false) public Long inscription;
    @Column(name="STATUT", nullable=false, length=20) public String statut;
    @Column(name="JUSTIFICATION", length=1000) public String justification;
    @Column(name="DATE_SAISIE", nullable=false) public java.time.LocalDateTime dateSaisie;
}
