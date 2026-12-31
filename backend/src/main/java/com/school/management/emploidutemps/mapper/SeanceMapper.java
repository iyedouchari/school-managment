package com.school.management.emploidutemps.mapper;

import com.school.management.common.mapper.DtoMapper;
import com.school.management.emploidutemps.dto.SeanceDto;
import com.school.management.emploidutemps.entity.Seance;
import org.springframework.stereotype.Component;

@Component
public class SeanceMapper implements DtoMapper<Seance,SeanceDto> {
    public Seance toEntity(SeanceDto input) {
        var entity=new Seance();
        entity.affectation = input.affectation();
        entity.salle = input.salle();
        entity.debut = input.debut();
        entity.fin = input.fin();
        entity.annulee = input.annulee();
        entity.type = input.type();
        return entity;
    }

    public SeanceDto toDto(Seance entity) {
        return new SeanceDto(entity.id, entity.affectation, entity.salle, entity.debut, entity.fin, entity.annulee, entity.type);
    }
}
