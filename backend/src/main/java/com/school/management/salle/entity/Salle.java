package com.school.management.salle.entity;

import com.school.management.common.entity.Row;
import jakarta.persistence.*;

@Entity
@Table(name="sc_salle")
public class Salle extends Row {
    @Column(name="c_numero") public String numero;
    @Column(name="c_capacite") public Integer capacite;
}
