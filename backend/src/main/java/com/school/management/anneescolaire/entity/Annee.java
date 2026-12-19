package com.school.management.anneescolaire.entity;

import com.school.management.common.entity.Row;
import jakarta.persistence.*;
import java.time.*;

@Entity
@Table(name="sc_annee")
public class Annee extends Row {
    @Column(name="c_libelle") public String libelle;
    @Column(name="c_debut") public LocalDate debut;
    @Column(name="c_fin") public LocalDate fin;
    @Column(name="c_cloture") public Boolean cloture;
}
