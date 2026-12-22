package com.school.management.ressource.entity;

import com.school.management.common.entity.Row;
import jakarta.persistence.*;
import java.time.*;

@Entity
@Table(name="sc_ressource")
public class Ressource extends Row {
    @Column(name="c_affectation") public Long affectation;
    @Column(name="c_titre") public String titre;
    @Column(name="c_type") public String type;
    @Lob @Column(name="c_consignes") public String consignes;
    @Column(name="c_echeance") public LocalDate echeance;
    @com.fasterxml.jackson.annotation.JsonIgnore @Lob @Column(name="c_fichier") public byte[] fichier;
    public boolean isDocument(){return fichier!=null;}
    @Column(name="c_date_ajout") public java.time.LocalDateTime dateAjout;
    @Column(name="c_fichier_url",length=1000) public String fichierUrl;
}
