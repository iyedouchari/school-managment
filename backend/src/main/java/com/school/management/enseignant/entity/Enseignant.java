package com.school.management.enseignant.entity;

import com.school.management.common.entity.Row;
import jakarta.persistence.*;

@Entity
@Table(name="ENSEIGNANT")
public class Enseignant extends Row {
    @org.hibernate.annotations.JdbcTypeCode(java.sql.Types.NUMERIC)
    @Column(name="UTILISATEUR_ID", nullable=false) public Long utilisateur;
    @Column(name="MATRICULE", nullable=false, length=30) public String matricule;
    @Column(name="NOM", nullable=false, length=100) public String nom;
    @Column(name="PRENOM", nullable=false, length=100) public String prenom;
    @Column(name="SPECIALITE", length=150) public String specialite;
    @Column(name="TELEPHONE", length=30) public String telephone;
    @org.hibernate.annotations.JdbcTypeCode(java.sql.Types.TIMESTAMP)
    @Column(name="DATE_EMBAUCHE") public java.time.LocalDate dateEmbauche;
}
