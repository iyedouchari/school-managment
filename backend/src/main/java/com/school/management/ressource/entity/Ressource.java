package com.school.management.ressource.entity;

import com.school.management.common.entity.Row;
import jakarta.persistence.*;
import java.time.*;

@Entity
@Table(name="RESSOURCE")
public class Ressource extends Row {
    @org.hibernate.annotations.JdbcTypeCode(java.sql.Types.NUMERIC)
    @Column(name="AFFECTATION_ID", nullable=false) public Long affectation;
    @Column(name="TITRE", nullable=false, length=200) public String titre;
    @Column(name="TYPE", nullable=false, length=30) public String type;
    @Column(name="MODE_DEVOIR", length=20) public String modeDevoir;
    @Column(name="DESCRIPTION", length=1000) public String consignes;
    @org.hibernate.annotations.JdbcTypeCode(java.sql.Types.TIMESTAMP)
    @Column(name="ECHEANCE") public LocalDate echeance;
    @com.fasterxml.jackson.annotation.JsonIgnore @Lob
    @Column(name="FICHIER") public byte[] fichier;
    public boolean isDocument(){return fichier!=null;}
    @Column(name="DATE_AJOUT", nullable=false) public java.time.LocalDateTime dateAjout;
    @Column(name="FICHIER_URL", length=1000) public String fichierUrl;
}
