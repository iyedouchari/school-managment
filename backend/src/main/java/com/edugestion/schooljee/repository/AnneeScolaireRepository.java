package com.edugestion.schooljee.repository;

import com.edugestion.schooljee.entity.AnneeScolaire;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.Optional;

public interface AnneeScolaireRepository extends JpaRepository<AnneeScolaire, Long> {
    Optional<AnneeScolaire> findFirstByActifOrderByDateDebutDesc(String actif);
    boolean existsByLibelleIgnoreCase(String libelle);
}
