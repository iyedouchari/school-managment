package com.school.management.matiere.repository;

import com.school.management.matiere.entity.Matiere;
import org.springframework.data.jpa.repository.JpaRepository;

public interface MatiereRepository extends JpaRepository<Matiere,Long> {
}
