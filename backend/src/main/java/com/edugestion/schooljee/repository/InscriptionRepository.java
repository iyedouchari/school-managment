package com.edugestion.schooljee.repository;

import com.edugestion.schooljee.entity.Inscription;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;

public interface InscriptionRepository extends JpaRepository<Inscription, Long> {
    List<Inscription> findAllByOrderByDateInscriptionDescIdDesc();
    long countByClasseIdAndStatut(Long classeId, String statut);
    long countByClasseNiveauIdAndStatut(Long niveauId, String statut);
    boolean existsByEleveIdAndAnneeScolaireIdAndStatut(Long eleveId, Long anneeScolaireId, String statut);
    boolean existsByEleveIdAndAnneeScolaireIdAndStatutAndIdNot(
        Long eleveId, Long anneeScolaireId, String statut, Long id
    );
}
