package com.school.management.note.mapper;

import com.school.management.common.mapper.DtoMapper;
import com.school.management.note.dto.NoteDto;
import com.school.management.note.entity.Note;
import com.school.management.common.repository.Catalog;
import com.school.management.inscription.entity.Inscription;
import com.school.management.affectation.entity.Affectation;
import com.school.management.affectation.mapper.AffectationMapper;
import com.school.management.evaluation.entity.Evaluation;
import com.school.management.evaluation.mapper.EvaluationMapper;
import com.school.management.enseignant.entity.Enseignant;
import org.springframework.stereotype.Component;

@Component
public class NoteMapper implements DtoMapper<Note,NoteDto> {
    private final Catalog db;
    private final EvaluationMapper evaluations;
    private final AffectationMapper courses;

    public NoteMapper(Catalog db,EvaluationMapper evaluations,AffectationMapper courses){
        this.db=db;
        this.evaluations=evaluations;
        this.courses=courses;
    }

    public Note toEntity(NoteDto input) {
        var entity=new Note();
        entity.evaluation = input.evaluation();
        entity.inscription = input.inscription();
        entity.valeur = input.valeur();
        entity.commentaire = input.commentaire();
        return entity;
    }

    public NoteDto toDto(Note entity) {
        NoteDto.Archive archive=null;
        if("CLOTUREE".equals(db.get(Inscription.class,entity.inscription).statut)){
            var exam=db.get(Evaluation.class,entity.evaluation);
            var course=db.get(Affectation.class,exam.affectation);
            var teacher=db.get(Enseignant.class,course.enseignant);
            archive=new NoteDto.Archive(evaluations.toDto(exam),courses.toDto(course),teacher.prenom+" "+teacher.nom);
        }
        return new NoteDto(entity.id,entity.evaluation,entity.inscription,entity.valeur,entity.commentaire,archive,entity.dateSaisie);
    }
}
