package com.school.management.filiere.entity;

import com.school.management.common.entity.Row;
import jakarta.persistence.*;

@Entity
@Table(name="FILIERE")
public class Filiere extends Row {
    @Column(name="NOM", nullable=false, length=100) public String nom;
    @Column(name="DESCRIPTION", length=500) public String description;
}
