package com.school.management.utilisateur.entity;

import com.school.management.common.entity.Row;
import jakarta.persistence.*;

@Entity
@Table(name="UTILISATEUR")
public class Utilisateur extends Row {
    @com.fasterxml.jackson.annotation.JsonIgnore
    @Column(name="RESET_HASH",length=100) public String resetHash;
    @com.fasterxml.jackson.annotation.JsonIgnore
    @Column(name="RESET_EXPIRATION") public java.time.LocalDateTime resetExpiration;
    @Column(name="ETAT_COMPTE",length=20) public String etat;
    @com.fasterxml.jackson.annotation.JsonIgnore
    @Column(name="MOTIF_REFUS",length=500) public String motifRefus;
    @com.fasterxml.jackson.annotation.JsonIgnore
    @Column(name="ACTIVATION_HASH",length=100) public String activationHash;
    @com.fasterxml.jackson.annotation.JsonIgnore
    @Column(name="ACTIVATION_EXPIRATION") public java.time.LocalDateTime activationExpiration;

    public String statut(){
        return etat==null ? (actif?"ACTIF":"DESACTIVE") : etat;
    }
    public boolean autorise(){
        return Boolean.TRUE.equals(actif) && "ACTIF".equals(statut());
    }
    @Column(name="EMAIL", nullable=false, length=254) public String email;
    @com.fasterxml.jackson.annotation.JsonIgnore
    @Column(name="PASSWORD_HASH", nullable=false, length=255) public String hash;
    @Column(name="ROLE", nullable=false, length=20) public String role;
    @Convert(converter=com.school.management.common.entity.OuiNon.class)
    @Column(name="ACTIF", nullable=false) public Boolean actif;
    @com.fasterxml.jackson.annotation.JsonIgnore
    @Convert(converter=com.school.management.common.entity.OuiNon.class)
    @Column(name="MDP_TEMPORAIRE",nullable=false) public Boolean temporaire=false;
    @org.hibernate.annotations.JdbcTypeCode(java.sql.Types.NUMERIC)
    @com.fasterxml.jackson.annotation.JsonIgnore
    @Column(name="REVISION", nullable=false) public Integer revision;
    @Column(name="PRENOM", length=100) public String prenom;
    @Column(name="NOM", length=100) public String nom;
    @Column(name="DATE_MODIFICATION") public java.time.LocalDateTime dateModification;
}
