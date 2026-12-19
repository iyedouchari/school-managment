package com.school.management.eleve.entity;

import com.school.management.common.entity.Row;
import jakarta.persistence.*;

@Entity
@Table(name="sc_eleve")
public class Eleve extends Row {
    @Column(name="c_utilisateur") public Long utilisateur;
    @Column(name="c_matricule") public String matricule;
    @Column(name="c_nom") public String nom;
    @Column(name="c_prenom") public String prenom;
}
