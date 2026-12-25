package com.edugestion.schooljee.repository;

import com.edugestion.schooljee.entity.Matiere;
import org.springframework.data.jpa.repository.JpaRepository;

public interface MatiereRepository extends JpaRepository<Matiere, Long> {
    boolean existsByCodeIgnoreCase(String code);
    boolean existsByNomIgnoreCase(String nom);
}
