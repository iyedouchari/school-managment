package com.school.management.affectation.repository;

import com.school.management.affectation.entity.Affectation;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Modifying;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

public interface AffectationRepository extends JpaRepository<Affectation,Long> {
    @Modifying
    @Query(value="""
        delete from AFFECTATION where ENSEIGNANT_ID = :id
          and not exists (select 1 from SEANCE x where x.AFFECTATION_ID = AFFECTATION.ID)
          and not exists (select 1 from EVALUATION x where x.AFFECTATION_ID = AFFECTATION.ID)
          and not exists (select 1 from RESSOURCE x where x.AFFECTATION_ID = AFFECTATION.ID)
        """,nativeQuery=true)
    int deleteWithoutHistory(@Param("id") Long id);

    boolean existsByEnseignant(Long id);
}
