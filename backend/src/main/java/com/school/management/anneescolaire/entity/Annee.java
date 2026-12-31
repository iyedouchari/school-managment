package com.school.management.anneescolaire.entity;

import com.school.management.common.entity.Row;
import jakarta.persistence.*;
import java.time.*;

@Entity
@Table(name="ANNEESCOLAIRE")
public class Annee extends Row {
    @Column(name="LIBELLE", nullable=false, length=30) public String libelle;
    @org.hibernate.annotations.JdbcTypeCode(java.sql.Types.TIMESTAMP)
    @Column(name="DATE_DEBUT", nullable=false) public LocalDate debut;
    @org.hibernate.annotations.JdbcTypeCode(java.sql.Types.TIMESTAMP)
    @Column(name="DATE_FIN", nullable=false) public LocalDate fin;
    @Convert(converter=org.hibernate.type.NumericBooleanConverter.class)
    @org.hibernate.annotations.JdbcTypeCode(java.sql.Types.NUMERIC)
    @Column(name="CLOTURE", nullable=false) public Boolean cloture;
    @Convert(converter=com.school.management.common.entity.OuiNon.class)
    @Column(name="ACTIF", nullable=false) public Boolean actif;
}
