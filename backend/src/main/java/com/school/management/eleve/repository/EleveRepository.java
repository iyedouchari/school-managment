package com.school.management.eleve.repository;

import com.school.management.eleve.entity.Eleve;
import org.springframework.data.jpa.repository.JpaRepository;

public interface EleveRepository extends JpaRepository<Eleve,Long> {
    java.util.Optional<Eleve> findByUtilisateur(Long utilisateur);
}
