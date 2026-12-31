package com.school.management.bulletin.entity;

import com.school.management.common.entity.Row;
import jakarta.persistence.*;
import java.math.*;
import java.time.*;

@Entity
@Table(name="BULLETIN")
public class Bulletin extends Row {
    @org.hibernate.annotations.JdbcTypeCode(java.sql.Types.NUMERIC)
    @Column(name="INSCRIPTION_ID", nullable=false) public Long inscription;
    @org.hibernate.annotations.JdbcTypeCode(java.sql.Types.NUMERIC)
    @Column(name="PERIODE_ID", nullable=false) public Long periode;
    @Column(name="MOYENNE", precision=5, scale=2) public BigDecimal moyenne;
    @Lob
    @Column(name="DETAILS") public String details;
    @Column(name="STATUT", nullable=false, length=20) public String statut;
    @Lob
    @Column(name="SNAPSHOT") public String snapshot;
    @Column(name="APPRECIATION", length=1000) public String appreciation;
    @org.hibernate.annotations.JdbcTypeCode(java.sql.Types.TIMESTAMP)
    @Column(name="PUBLICATION") public LocalDate publication;
    @Column(name="DATE_GENERATION") public java.time.LocalDateTime dateGeneration;
}
