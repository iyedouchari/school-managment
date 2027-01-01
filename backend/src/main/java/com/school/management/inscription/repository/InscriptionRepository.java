package com.school.management.inscription.repository;

import com.school.management.inscription.entity.Inscription;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Modifying;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

public interface InscriptionRepository extends JpaRepository<Inscription,Long> {
    @Modifying
    @Query(value="""
        delete from INSCRIPTION where ELEVE_ID = :id
          and not exists (select 1 from NOTE x where x.INSCRIPTION_ID = INSCRIPTION.ID)
          and not exists (select 1 from ABSENCE x where x.INSCRIPTION_ID = INSCRIPTION.ID)
          and not exists (select 1 from BULLETIN x where x.INSCRIPTION_ID = INSCRIPTION.ID)
          and not exists (select 1 from RENDU_DEVOIR x where x.INSCRIPTION_ID = INSCRIPTION.ID)
        """,nativeQuery=true)
    int deleteWithoutHistory(@Param("id") Long id);

    boolean existsByEleve(Long id);
}
