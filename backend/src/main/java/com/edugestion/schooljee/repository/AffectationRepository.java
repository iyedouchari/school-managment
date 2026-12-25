package com.edugestion.schooljee.repository;

import com.edugestion.schooljee.entity.Affectation;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;

public interface AffectationRepository extends JpaRepository<Affectation, Long> {
    List<Affectation> findByClasseId(Long classeId);
    boolean existsByEnseignantIdAndClasseIdAndMatiereId(Long enseignantId, Long classeId, Long matiereId);
    boolean existsByEnseignantIdAndClasseIdAndMatiereIdAndIdNot(
        Long enseignantId, Long classeId, Long matiereId, Long id
    );
}
