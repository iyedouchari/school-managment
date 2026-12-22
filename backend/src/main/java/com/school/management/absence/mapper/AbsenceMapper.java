package com.school.management.absence.mapper;

import com.school.management.absence.dto.AbsenceDto;
import com.school.management.absence.entity.Absence;
import com.school.management.common.mapper.DtoMapper;
import com.school.management.common.repository.Catalog;
import com.school.management.emploidutemps.entity.Seance;
import com.school.management.affectation.entity.Affectation;
import com.school.management.matiere.entity.Matiere;
import org.springframework.stereotype.Component;

@Component
public class AbsenceMapper implements DtoMapper<Absence,AbsenceDto> {
    private final Catalog db;

    public AbsenceMapper(Catalog db){
        this.db=db;
    }

    public Absence toEntity(AbsenceDto input) {
        var entity=new Absence();
        entity.seance = input.seance();
        entity.inscription = input.inscription();
        entity.statut = input.statut();
        entity.justification = input.justification();
        return entity;
    }

    public AbsenceDto toDto(Absence entity) {
        // A former student retains attendance history without access to the class timetable.
        var session=db.get(Seance.class,entity.seance);
        var course=db.get(Affectation.class,session.affectation);
        return new AbsenceDto(entity.id,entity.seance,entity.inscription,entity.statut,entity.justification,
            session.debut,session.fin,session.annulee,db.get(Matiere.class,course.matiere).nom,entity.dateSaisie);
    }
}
