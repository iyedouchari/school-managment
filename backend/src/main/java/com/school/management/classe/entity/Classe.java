package com.school.management.classe.entity;

import com.school.management.common.entity.Row;
import jakarta.persistence.*;

@Entity
@Table(name="CLASSE")
public class Classe extends Row {
    @org.hibernate.annotations.JdbcTypeCode(java.sql.Types.NUMERIC)
    @Column(name="ANNEE_ID", nullable=false) public Long annee;
    @org.hibernate.annotations.JdbcTypeCode(java.sql.Types.NUMERIC)
    @Column(name="NIVEAU_ID", nullable=false) public Long niveau;
    @org.hibernate.annotations.JdbcTypeCode(java.sql.Types.NUMERIC)
    @Column(name="FILIERE_ID") public Long filiere;
    @Column(name="NOM", nullable=false, length=100) public String nom;
    @org.hibernate.annotations.JdbcTypeCode(java.sql.Types.NUMERIC)
    @Column(name="CAPACITE") public Integer capacite;
}
