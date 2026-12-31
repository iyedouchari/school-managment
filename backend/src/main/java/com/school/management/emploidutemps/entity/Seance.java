package com.school.management.emploidutemps.entity;

import com.school.management.common.entity.Row;
import jakarta.persistence.*;
import java.time.*;

@Entity
@Table(name="SEANCE")
public class Seance extends Row {
    @org.hibernate.annotations.JdbcTypeCode(java.sql.Types.NUMERIC)
    @Column(name="AFFECTATION_ID", nullable=false) public Long affectation;
    @org.hibernate.annotations.JdbcTypeCode(java.sql.Types.NUMERIC)
    @Column(name="SALLE_ID", nullable=false) public Long salle;
    @Column(name="DATE_DEBUT", nullable=false) public LocalDateTime debut;
    @Column(name="DATE_FIN", nullable=false) public LocalDateTime fin;
    @Convert(converter=org.hibernate.type.NumericBooleanConverter.class)
    @org.hibernate.annotations.JdbcTypeCode(java.sql.Types.NUMERIC)
    @Column(name="ANNULEE", nullable=false) public Boolean annulee;
    @Column(name="TYPE_SEANCE", nullable=false, length=30) public String type;
}
