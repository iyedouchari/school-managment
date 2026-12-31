package com.school.management.matiere.entity;

import com.school.management.common.entity.Row;
import jakarta.persistence.*;

@Entity
@Table(name="MATIERE")
public class Matiere extends Row {
    @Column(name="CODE", nullable=false, length=30) public String code;
    @Column(name="NOM", nullable=false, length=120) public String nom;
    @Column(name="DESCRIPTION", length=500) public String description;
}
