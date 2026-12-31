package com.school.management.ressource.entity;

import com.school.management.common.entity.Row;
import jakarta.persistence.*;
import java.time.*;

@Entity
@Table(name="RENDU_DEVOIR")
public class RenduDevoir extends Row {
    @org.hibernate.annotations.JdbcTypeCode(java.sql.Types.NUMERIC)
    @Column(name="RESSOURCE_ID", nullable=false) public Long ressource;
    @org.hibernate.annotations.JdbcTypeCode(java.sql.Types.NUMERIC)
    @Column(name="INSCRIPTION_ID", nullable=false) public Long inscription;
    @Column(name="STATUT", nullable=false, length=20) public String statut;
    @Column(name="FICHIER_NOM", length=255) public String fichierNom;
    @Column(name="FICHIER_TYPE", length=100) public String fichierType;
    @com.fasterxml.jackson.annotation.JsonIgnore @Lob
    @Column(name="FICHIER") public byte[] fichier;
    public boolean isDocument(){ return fichier != null; }
    @Column(name="DATE_REMISE", nullable=false) public LocalDateTime dateRemise;
    @Column(name="COMMENTAIRE", length=1000) public String commentaire;
    @Column(name="DATE_CORRECTION") public LocalDateTime dateCorrection;
}
