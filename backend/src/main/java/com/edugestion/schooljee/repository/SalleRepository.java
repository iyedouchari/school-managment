package com.edugestion.schooljee.repository;

import com.edugestion.schooljee.entity.Salle;
import org.springframework.data.jpa.repository.JpaRepository;

public interface SalleRepository extends JpaRepository<Salle, Long> {
    boolean existsByNumeroIgnoreCase(String numero);
}
