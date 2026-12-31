package com.school.management.eleve.entity;

import com.school.management.common.entity.Row;
import jakarta.persistence.*;

@Entity
@Table(name="ELEVE")
public class Eleve extends Row {
    @org.hibernate.annotations.JdbcTypeCode(java.sql.Types.NUMERIC)
    @Column(name="UTILISATEUR_ID", nullable=false) public Long utilisateur;
    @Column(name="MATRICULE", nullable=false, length=30) public String matricule;
    @Column(name="NOM", nullable=false, length=100) public String nom;
    @Column(name="PRENOM", nullable=false, length=100) public String prenom;
    @org.hibernate.annotations.JdbcTypeCode(java.sql.Types.TIMESTAMP)
    @Column(name="DATE_NAISSANCE") public java.time.LocalDate dateNaissance;
    @Column(name="TELEPHONE", length=30) public String telephone;
    @Column(name="ADRESSE", length=500) public String adresse;
}
