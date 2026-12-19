package com.school.management.emploidutemps.entity;

import com.school.management.common.entity.Row;
import jakarta.persistence.*;
import java.time.*;

@Entity
@Table(name="sc_seance")
public class Seance extends Row {
    @Column(name="c_affectation") public Long affectation;
    @Column(name="c_salle") public Long salle;
    @Column(name="c_debut") public LocalDateTime debut;
    @Column(name="c_fin") public LocalDateTime fin;
    @Column(name="c_annulee") public Boolean annulee;
}
