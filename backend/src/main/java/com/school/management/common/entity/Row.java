package com.school.management.common.entity;



import jakarta.persistence.*;

@MappedSuperclass
public abstract class Row {
    @Id @GeneratedValue(strategy=GenerationType.IDENTITY)
    @org.hibernate.annotations.JdbcTypeCode(java.sql.Types.NUMERIC)
    @Column(name="ID",nullable=false) public Long id;
}
