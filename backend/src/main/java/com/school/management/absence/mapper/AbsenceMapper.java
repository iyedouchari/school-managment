package com.school.management.absence.mapper;

import com.school.management.absence.dto.AbsenceDto;
import com.school.management.absence.entity.Absence;
import com.school.management.common.mapper.DtoMapper;
import org.springframework.stereotype.Component;

@Component
public class AbsenceMapper implements DtoMapper<Absence,AbsenceDto> {
    public Absence toEntity(AbsenceDto input) {
        var entity=new Absence();
        entity.seance = input.seance();
        entity.inscription = input.inscription();
        entity.statut = input.statut();
        entity.justification = input.justification();
        return entity;
    }

    public AbsenceDto toDto(Absence entity) {
        return new AbsenceDto(entity.id, entity.seance, entity.inscription, entity.statut, entity.justification);
    }
}
