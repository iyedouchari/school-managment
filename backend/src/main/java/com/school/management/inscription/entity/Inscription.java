package com.school.management.inscription.entity;

import com.school.management.common.entity.Row;
import jakarta.persistence.*;
import java.time.*;

@Entity
@Table(name="INSCRIPTION")
public class Inscription extends Row {
    @org.hibernate.annotations.JdbcTypeCode(java.sql.Types.NUMERIC)
    @Column(name="ELEVE_ID", nullable=false) public Long eleve;
    @org.hibernate.annotations.JdbcTypeCode(java.sql.Types.NUMERIC)
    @Column(name="CLASSE_ID", nullable=false) public Long classe;
    @org.hibernate.annotations.JdbcTypeCode(java.sql.Types.TIMESTAMP)
    @Column(name="DATE_INSCRIPTION", nullable=false) public LocalDate entree;
    @Column(name="STATUT", nullable=false, length=20) public String statut;
    @org.hibernate.annotations.JdbcTypeCode(java.sql.Types.NUMERIC)
    @Column(name="ANNEE_SCOLAIRE_ID", nullable=false) public Long annee;
}
