package com.school.management.periode.entity;

import com.school.management.common.entity.Row;
import jakarta.persistence.*;
import java.time.*;

@Entity
@Table(name="PERIODE")
public class Periode extends Row {
    @org.hibernate.annotations.JdbcTypeCode(java.sql.Types.NUMERIC)
    @Column(name="ANNEE_ID", nullable=false) public Long annee;
    @Column(name="NOM", nullable=false, length=50) public String nom;
    @org.hibernate.annotations.JdbcTypeCode(java.sql.Types.TIMESTAMP)
    @Column(name="DATE_DEBUT", nullable=false) public LocalDate debut;
    @org.hibernate.annotations.JdbcTypeCode(java.sql.Types.TIMESTAMP)
    @Column(name="DATE_FIN", nullable=false) public LocalDate fin;
    @Convert(converter=org.hibernate.type.NumericBooleanConverter.class)
    @org.hibernate.annotations.JdbcTypeCode(java.sql.Types.NUMERIC)
    @Column(name="CLOTURE", nullable=false) public Boolean cloture;
}
