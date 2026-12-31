package com.school.management.niveau.entity;

import com.school.management.common.entity.Row;
import jakarta.persistence.*;

@Entity
@Table(name="NIVEAU")
public class Niveau extends Row {
    @Column(name="NOM", nullable=false, length=80) public String nom;
}
