package com.school.management.bulletin.entity;

import com.school.management.common.entity.Row;
import jakarta.persistence.*;
import java.math.*;
import java.time.*;

@Entity
@Table(name="sc_bulletin")
public class Bulletin extends Row {
    @Column(name="c_inscription") public Long inscription;
    @Column(name="c_periode") public Long periode;
    @Column(name="c_moyenne") public BigDecimal moyenne;
    @Lob @Column(name="c_details") public String details;
    @Column(name="c_statut") public String statut;
    @Lob @Column(name="c_snapshot") public String snapshot;
    @Column(name="c_appreciation",length=1000) public String appreciation;
    @Column(name="c_publication") public LocalDate publication;
    @Column(name="c_date_generation") public java.time.LocalDateTime dateGeneration;
}
