package com.school.management.utilisateur.repository;

import com.school.management.utilisateur.entity.Utilisateur;
import org.springframework.data.jpa.repository.JpaRepository;

public interface UtilisateurRepository extends JpaRepository<Utilisateur,Long> {
    Utilisateur findByEmailIgnoreCase(String email);
    Utilisateur findByEmail(String email);
}
