package com.edugestion.schooljee.entity;

import jakarta.persistence.*;
import java.time.LocalDateTime;

@Entity
@Table(name = "SEANCE")
public class Seance {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    @Column(name = "ID")
    private Long id;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "AFFECTATION_ID", nullable = false)
    private Affectation affectation;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "SALLE_ID", nullable = false)
    private Salle salle;

    @Column(name = "DATE_DEBUT", nullable = false)
    private LocalDateTime dateDebut;

    @Column(name = "DATE_FIN", nullable = false)
    private LocalDateTime dateFin;

    @Column(name = "TYPE_SEANCE", nullable = false, length = 30)
    private String typeSeance = "COURS"; // COURS, TP, EXAMEN, AUTRE

    @PrePersist
    protected void onCreate() {
        if (typeSeance == null) {
            typeSeance = "COURS";
        }
    }

    public Long getId() { return id; }
    public void setId(Long id) { this.id = id; }

    public Affectation getAffectation() { return affectation; }
    public void setAffectation(Affectation affectation) { this.affectation = affectation; }

    public Salle getSalle() { return salle; }
    public void setSalle(Salle salle) { this.salle = salle; }

    public LocalDateTime getDateDebut() { return dateDebut; }
    public void setDateDebut(LocalDateTime dateDebut) { this.dateDebut = dateDebut; }

    public LocalDateTime getDateFin() { return dateFin; }
    public void setDateFin(LocalDateTime dateFin) { this.dateFin = dateFin; }

    public String getTypeSeance() { return typeSeance; }
    public void setTypeSeance(String typeSeance) { this.typeSeance = typeSeance; }
}
