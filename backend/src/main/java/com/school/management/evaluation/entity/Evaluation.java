package com.school.management.evaluation.entity;

import com.school.management.common.entity.Row;
import jakarta.persistence.*;
import java.math.*;
import java.time.*;

@Entity
@Table(name="sc_evaluation")
public class Evaluation extends Row {
    @Column(name="c_affectation") public Long affectation;
    @Column(name="c_periode") public Long periode;
    @Column(name="c_titre") public String titre;
    @Column(name="c_type") public String type;
    @Column(name="c_jour") public LocalDate jour;
    @Column(name="c_coefficient") public BigDecimal coefficient;
    @Column(name="c_bareme") public BigDecimal bareme;
}
