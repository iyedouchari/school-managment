package com.edugestion.schooljee.repository;

import com.edugestion.schooljee.entity.Seance;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import java.time.LocalDateTime;
import java.util.List;

public interface SeanceRepository extends JpaRepository<Seance, Long> {

    List<Seance> findByAffectationClasseIdOrderByDateDebutAsc(Long classeId);

    @Query("""
        SELECT s FROM Seance s
        WHERE s.salle.id = :salleId
          AND s.dateDebut < :dateFin
          AND s.dateFin > :dateDebut
          AND (:excludeId IS NULL OR s.id <> :excludeId)
    """)
    List<Seance> findOverlappingByRoom(
        @Param("salleId") Long salleId,
        @Param("dateDebut") LocalDateTime dateDebut,
        @Param("dateFin") LocalDateTime dateFin,
        @Param("excludeId") Long excludeId
    );

    @Query("""
        SELECT s FROM Seance s
        WHERE s.affectation.enseignant.id = :enseignantId
          AND s.dateDebut < :dateFin
          AND s.dateFin > :dateDebut
          AND (:excludeId IS NULL OR s.id <> :excludeId)
    """)
    List<Seance> findOverlappingByTeacher(
        @Param("enseignantId") Long enseignantId,
        @Param("dateDebut") LocalDateTime dateDebut,
        @Param("dateFin") LocalDateTime dateFin,
        @Param("excludeId") Long excludeId
    );

    @Query("""
        SELECT s FROM Seance s
        WHERE s.affectation.classe.id = :classeId
          AND s.dateDebut < :dateFin
          AND s.dateFin > :dateDebut
          AND (:excludeId IS NULL OR s.id <> :excludeId)
    """)
    List<Seance> findOverlappingByClass(
        @Param("classeId") Long classeId,
        @Param("dateDebut") LocalDateTime dateDebut,
        @Param("dateFin") LocalDateTime dateFin,
        @Param("excludeId") Long excludeId
    );
}
