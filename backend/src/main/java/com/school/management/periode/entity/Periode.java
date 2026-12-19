package com.school.management.periode.entity;

import com.school.management.common.entity.Row;
import jakarta.persistence.*;
import java.time.*;

@Entity
@Table(name="sc_periode")
public class Periode extends Row {
    @Column(name="c_annee") public Long annee;
    @Column(name="c_nom") public String nom;
    @Column(name="c_debut") public LocalDate debut;
    @Column(name="c_fin") public LocalDate fin;
    @Column(name="c_cloture") public Boolean cloture;
}
