package com.school.management.affectation.mapper;

import com.school.management.affectation.dto.AffectationDto;
import com.school.management.affectation.entity.Affectation;
import com.school.management.common.mapper.DtoMapper;
import org.springframework.stereotype.Component;

@Component
public class AffectationMapper implements DtoMapper<Affectation,AffectationDto> {
    public Affectation toEntity(AffectationDto input) {
        var entity=new Affectation();
        entity.enseignant = input.enseignant();
        entity.classe = input.classe();
        entity.matiere = input.matiere();
        entity.coefficient = input.coefficient();
        return entity;
    }

    public AffectationDto toDto(Affectation entity) {
        return new AffectationDto(entity.id, entity.enseignant, entity.classe, entity.matiere, entity.coefficient);
    }
}
