package com.school.management.affectation.entity;

import com.school.management.common.entity.Row;
import jakarta.persistence.*;
import java.math.*;

@Entity
@Table(name="AFFECTATION")
public class Affectation extends Row {
    @org.hibernate.annotations.JdbcTypeCode(java.sql.Types.NUMERIC)
    @Column(name="ENSEIGNANT_ID", nullable=false) public Long enseignant;
    @org.hibernate.annotations.JdbcTypeCode(java.sql.Types.NUMERIC)
    @Column(name="CLASSE_ID", nullable=false) public Long classe;
    @org.hibernate.annotations.JdbcTypeCode(java.sql.Types.NUMERIC)
    @Column(name="MATIERE_ID", nullable=false) public Long matiere;
    @Column(name="COEFFICIENT", nullable=false, precision=14, scale=4) public BigDecimal coefficient;
}
