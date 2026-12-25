package com.edugestion.schooljee.entity;

import jakarta.persistence.*;
import java.math.BigDecimal;

@Entity
@Table(name = "AFFECTATION")
public class Affectation {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    @Column(name = "ID")
    private Long id;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "ENSEIGNANT_ID", nullable = false)
    private Enseignant enseignant;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "CLASSE_ID", nullable = false)
    private Classe classe;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "MATIERE_ID", nullable = false)
    private Matiere matiere;

    @Column(name = "COEFFICIENT", nullable = false, precision = 6, scale = 2)
    private BigDecimal coefficient = BigDecimal.ONE;

    public Long getId() { return id; }
    public void setId(Long id) { this.id = id; }

    public Enseignant getEnseignant() { return enseignant; }
    public void setEnseignant(Enseignant enseignant) { this.enseignant = enseignant; }

    public Classe getClasse() { return classe; }
    public void setClasse(Classe classe) { this.classe = classe; }

    public Matiere getMatiere() { return matiere; }
    public void setMatiere(Matiere matiere) { this.matiere = matiere; }

    public BigDecimal getCoefficient() { return coefficient; }
    public void setCoefficient(BigDecimal coefficient) { this.coefficient = coefficient; }
}
