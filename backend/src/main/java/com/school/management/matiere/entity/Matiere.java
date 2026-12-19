package com.school.management.matiere.entity;

import com.school.management.common.entity.Row;
import jakarta.persistence.*;

@Entity
@Table(name="sc_matiere")
public class Matiere extends Row {
    @Column(name="c_code") public String code;
    @Column(name="c_nom") public String nom;
}
