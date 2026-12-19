package com.school.management.classe.entity;

import com.school.management.common.entity.Row;
import jakarta.persistence.*;

@Entity
@Table(name="sc_classe")
public class Classe extends Row {
    @Column(name="c_annee") public Long annee;
    @Column(name="c_niveau") public Long niveau;
    @Column(name="c_filiere") public Long filiere;
    @Column(name="c_nom") public String nom;
}
