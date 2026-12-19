package com.school.management.common.entity;



import jakarta.persistence.*;

@MappedSuperclass
public abstract class Row {
    @Id @GeneratedValue(strategy=GenerationType.IDENTITY)
    public Long id;
}
