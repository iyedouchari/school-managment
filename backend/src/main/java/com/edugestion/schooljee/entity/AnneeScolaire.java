package com.edugestion.schooljee.entity;

import jakarta.persistence.*;
import java.time.LocalDate;

@Entity
@Table(name = "ANNEESCOLAIRE")
public class AnneeScolaire {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    @Column(name = "ID")
    private Long id;

    @Column(name = "LIBELLE", nullable = false, unique = true, length = 30)
    private String libelle;

    @Column(name = "DATE_DEBUT", nullable = false)
    private LocalDate dateDebut;

    @Column(name = "DATE_FIN", nullable = false)
    private LocalDate dateFin;

    @Column(name = "ACTIF", nullable = false, length = 1, columnDefinition = "CHAR(1)")
    private String actif = "N";

    public Long getId() { return id; }
    public void setId(Long id) { this.id = id; }

    public String getLibelle() { return libelle; }
    public void setLibelle(String libelle) { this.libelle = libelle; }

    public LocalDate getDateDebut() { return dateDebut; }
    public void setDateDebut(LocalDate dateDebut) { this.dateDebut = dateDebut; }

    public LocalDate getDateFin() { return dateFin; }
    public void setDateFin(LocalDate dateFin) { this.dateFin = dateFin; }

    public String getActif() { return actif; }
    public void setActif(String actif) { this.actif = actif; }

    public boolean isActif() { return "O".equalsIgnoreCase(actif); }
}
