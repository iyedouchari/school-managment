package com.edugestion.schooljee.repository;

import com.edugestion.schooljee.entity.Niveau;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.Optional;

public interface NiveauRepository extends JpaRepository<Niveau, Long> {
    Optional<Niveau> findByNomIgnoreCase(String nom);
    boolean existsByNomIgnoreCase(String nom);
}
