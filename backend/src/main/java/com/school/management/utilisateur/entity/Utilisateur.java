package com.school.management.utilisateur.entity;

import com.school.management.common.entity.Row;
import jakarta.persistence.*;

@Entity
@Table(name="sc_utilisateur")
public class Utilisateur extends Row {
    @Column(name="c_email") public String email;
    @com.fasterxml.jackson.annotation.JsonIgnore @Column(name="c_hash") public String hash;
    @Column(name="c_role") public String role;
    @Column(name="c_actif") public Boolean actif;
    @com.fasterxml.jackson.annotation.JsonIgnore @Column(name="c_revision") public Integer revision;
}
