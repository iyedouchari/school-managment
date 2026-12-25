package com.edugestion.schooljee.entity;

import jakarta.persistence.*;

@Entity
@Table(name = "NIVEAU")
public class Niveau {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    @Column(name = "ID")
    private Long id;

    @Column(name = "NOM", nullable = false, unique = true, length = 80)
    private String nom;

    public Long getId() { return id; }
    public void setId(Long id) { this.id = id; }

    public String getNom() { return nom; }
    public void setNom(String nom) { this.nom = nom; }
}
