package com.school.management.inscription.entity;

import com.school.management.common.entity.Row;
import jakarta.persistence.*;
import java.time.*;

@Entity
@Table(name="sc_inscription")
public class Inscription extends Row {
    @Column(name="c_eleve") public Long eleve;
    @Column(name="c_classe") public Long classe;
    @Column(name="c_entree") public LocalDate entree;
    @Column(name="c_statut") public String statut;
}
