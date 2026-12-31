package com.school.management.note.entity;

import com.school.management.common.entity.Row;
import jakarta.persistence.*;
import java.math.*;

@Entity
@Table(name="NOTE")
public class Note extends Row {
    @org.hibernate.annotations.JdbcTypeCode(java.sql.Types.NUMERIC)
    @Column(name="EVALUATION_ID", nullable=false) public Long evaluation;
    @org.hibernate.annotations.JdbcTypeCode(java.sql.Types.NUMERIC)
    @Column(name="INSCRIPTION_ID", nullable=false) public Long inscription;
    @Column(name="VALEUR", nullable=false, precision=14, scale=4) public BigDecimal valeur;
    @Column(name="COMMENTAIRE", length=500) public String commentaire;
    @Column(name="DATE_SAISIE", nullable=false) public java.time.LocalDateTime dateSaisie;
}
