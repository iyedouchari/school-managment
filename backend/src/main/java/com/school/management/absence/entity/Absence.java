package com.school.management.absence.entity;

import com.school.management.common.entity.Row;
import jakarta.persistence.*;

@Entity
@Table(name="sc_absence")
public class Absence extends Row {
    @Column(name="c_seance") public Long seance;
    @Column(name="c_inscription") public Long inscription;
    @Column(name="c_statut") public String statut;
    @Column(name="c_justification",length=1000) public String justification;
    @Column(name="c_date_saisie") public java.time.LocalDateTime dateSaisie;
}
