package com.edugestion.schooljee.repository;

import com.edugestion.schooljee.entity.Enseignant;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.Optional;

public interface EnseignantRepository extends JpaRepository<Enseignant, Long> {
    Optional<Enseignant> findByUtilisateurId(Long utilisateurId);
    boolean existsByMatriculeIgnoreCase(String matricule);
    boolean existsByUtilisateurId(Long utilisateurId);
}
