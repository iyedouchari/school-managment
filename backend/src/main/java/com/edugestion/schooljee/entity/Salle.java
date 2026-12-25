package com.edugestion.schooljee.entity;

import jakarta.persistence.*;

@Entity
@Table(name = "SALLE")
public class Salle {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    @Column(name = "ID")
    private Long id;

    @Column(name = "NUMERO", nullable = false, unique = true, length = 30)
    private String numero;

    @Column(name = "CAPACITE", nullable = false, precision = 4)
    private Integer capacite;

    @Column(name = "TYPE_SALLE", length = 50)
    private String typeSalle;

    public Long getId() { return id; }
    public void setId(Long id) { this.id = id; }

    public String getNumero() { return numero; }
    public void setNumero(String numero) { this.numero = numero; }

    public Integer getCapacite() { return capacite; }
    public void setCapacite(Integer capacite) { this.capacite = capacite; }

    public String getTypeSalle() { return typeSalle; }
    public void setTypeSalle(String typeSalle) { this.typeSalle = typeSalle; }
}
