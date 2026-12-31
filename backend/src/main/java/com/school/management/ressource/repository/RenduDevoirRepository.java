package com.school.management.ressource.repository;

import com.school.management.ressource.entity.RenduDevoir;
import java.util.*;
import org.springframework.data.jpa.repository.JpaRepository;

public interface RenduDevoirRepository extends JpaRepository<RenduDevoir, Long> {
    Optional<RenduDevoir> findByRessourceAndInscription(Long ressource, Long inscription);
    List<RenduDevoir> findByRessource(Long ressource);
}
