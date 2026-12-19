package com.school.management.niveau.entity;

import com.school.management.common.entity.Row;
import jakarta.persistence.*;

@Entity
@Table(name="sc_niveau")
public class Niveau extends Row {
    @Column(name="c_nom") public String nom;
}
