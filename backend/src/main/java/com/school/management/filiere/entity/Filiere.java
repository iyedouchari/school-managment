package com.school.management.filiere.entity;

import com.school.management.common.entity.Row;
import jakarta.persistence.*;

@Entity
@Table(name="sc_filiere")
public class Filiere extends Row {
    @Column(name="c_nom") public String nom;
}
