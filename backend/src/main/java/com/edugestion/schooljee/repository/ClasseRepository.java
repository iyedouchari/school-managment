package com.edugestion.schooljee.repository;

import com.edugestion.schooljee.entity.Classe;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;

public interface ClasseRepository extends JpaRepository<Classe, Long> {
    List<Classe> findByAnneeScolaireId(Long anneeId);
    long countByNiveauId(Long niveauId);
    long countByFiliereId(Long filiereId);
    boolean existsByAnneeScolaireIdAndNomIgnoreCase(Long anneeId, String nom);
}
