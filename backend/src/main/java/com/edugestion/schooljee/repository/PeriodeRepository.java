package com.edugestion.schooljee.repository;

import com.edugestion.schooljee.entity.Periode;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;

public interface PeriodeRepository extends JpaRepository<Periode, Long> {
    List<Periode> findByAnneeScolaireIdOrderByDateDebutAsc(Long anneeId);
    boolean existsByAnneeScolaireIdAndNomIgnoreCase(Long anneeId, String nom);
}
