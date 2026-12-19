package com.school.management.affectation.repository;

import com.school.management.affectation.entity.Affectation;
import org.springframework.data.jpa.repository.JpaRepository;

public interface AffectationRepository extends JpaRepository<Affectation,Long> {
}
