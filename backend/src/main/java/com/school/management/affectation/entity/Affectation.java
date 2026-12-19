package com.school.management.affectation.entity;

import com.school.management.common.entity.Row;
import jakarta.persistence.*;
import java.math.*;

@Entity
@Table(name="sc_affectation")
public class Affectation extends Row {
    @Column(name="c_enseignant") public Long enseignant;
    @Column(name="c_classe") public Long classe;
    @Column(name="c_matiere") public Long matiere;
    @Column(name="c_coefficient") public BigDecimal coefficient;
}
