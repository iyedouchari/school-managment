package com.school.management.enseignant.repository;

import com.school.management.enseignant.entity.Enseignant;
import org.springframework.data.jpa.repository.JpaRepository;

public interface EnseignantRepository extends JpaRepository<Enseignant,Long> {
    java.util.Optional<Enseignant> findByUtilisateur(Long utilisateur);
}
