package com.school.management.note.entity;

import com.school.management.common.entity.Row;
import jakarta.persistence.*;
import java.math.*;

@Entity
@Table(name="sc_note")
public class Note extends Row {
    @Column(name="c_evaluation") public Long evaluation;
    @Column(name="c_inscription") public Long inscription;
    @Column(name="c_valeur") public BigDecimal valeur;
    @Column(name="c_commentaire") public String commentaire;
}
