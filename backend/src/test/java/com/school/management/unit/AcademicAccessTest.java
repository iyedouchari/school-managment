package com.school.management.unit;

import com.school.management.common.repository.Catalog;
import com.school.management.evaluation.entity.Evaluation;
import com.school.management.evaluation.mapper.EvaluationMapper;
import com.school.management.evaluation.repository.EvaluationRepository;
import com.school.management.evaluation.service.EvaluationService;
import com.school.management.ressource.entity.Ressource;
import com.school.management.ressource.mapper.RessourceMapper;
import com.school.management.ressource.repository.RessourceRepository;
import com.school.management.ressource.service.RessourceService;
import com.school.management.utilisateur.entity.Utilisateur;
import org.junit.jupiter.api.Test;
import org.springframework.web.server.ResponseStatusException;
import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.Mockito.*;

class AcademicAccessTest {
    private final Catalog db=mock(Catalog.class);
    private final Utilisateur teacher=new Utilisateur();

    AcademicAccessTest(){
        teacher.role="ENSEIGNANT";
        teacher.id=42L;
    }

    @Test void unrelatedTeacherCannotReadOrDeleteExam(){
        var exam=new Evaluation();
        exam.affectation=5L;
        when(db.get(Evaluation.class,1L)).thenReturn(exam);
        var repository=mock(EvaluationRepository.class);
        var service=new EvaluationService(db,repository,new EvaluationMapper());
        assertEquals(403,assertThrows(ResponseStatusException.class,()->service.get(teacher,1L)).getStatusCode().value());
        assertEquals(403,assertThrows(ResponseStatusException.class,()->service.delete(teacher,1L)).getStatusCode().value());
        verifyNoInteractions(repository);
    }

    @Test void unrelatedTeacherCannotDownload(){
        var file=new Ressource();
        file.affectation=5L;
        file.fichier=new byte[]{1};
        when(db.get(Ressource.class,1L)).thenReturn(file);
        var service=new RessourceService(db,mock(RessourceRepository.class),new RessourceMapper());
        assertEquals(403,assertThrows(ResponseStatusException.class,()->service.download(teacher,1L)).getStatusCode().value());
    }
}
