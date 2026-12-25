package com.edugestion.schooljee.repository;

import com.edugestion.schooljee.entity.Eleve;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.Optional;

public interface EleveRepository extends JpaRepository<Eleve, Long> {
    Optional<Eleve> findByUtilisateurId(Long utilisateurId);
    boolean existsByMatriculeIgnoreCase(String matricule);
    boolean existsByUtilisateurId(Long utilisateurId);
}
