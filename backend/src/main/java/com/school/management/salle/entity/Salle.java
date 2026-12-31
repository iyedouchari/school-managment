package com.school.management.salle.entity;

import com.school.management.common.entity.Row;
import jakarta.persistence.*;

@Entity
@Table(name="SALLE")
public class Salle extends Row {
    @Column(name="NUMERO", nullable=false, length=30) public String numero;
    @org.hibernate.annotations.JdbcTypeCode(java.sql.Types.NUMERIC)
    @Column(name="CAPACITE", nullable=false) public Integer capacite;
    @Column(name="TYPE_SALLE", length=50) public String type;
}
