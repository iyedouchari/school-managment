package com.school.management.evaluation.mapper;

import com.school.management.common.mapper.DtoMapper;
import com.school.management.evaluation.dto.EvaluationDto;
import com.school.management.evaluation.entity.Evaluation;
import org.springframework.stereotype.Component;

@Component
public class EvaluationMapper implements DtoMapper<Evaluation,EvaluationDto> {
    public Evaluation toEntity(EvaluationDto input) {
        var entity=new Evaluation();
        entity.affectation = input.affectation();
        entity.periode = input.periode();
        entity.titre = input.titre();
        entity.type = input.type();
        entity.jour = input.jour();
        entity.coefficient = input.coefficient();
        entity.bareme = input.bareme();
        return entity;
    }

    public EvaluationDto toDto(Evaluation entity) {
        return new EvaluationDto(entity.id, entity.affectation, entity.periode, entity.titre, java.util.Objects.toString(entity.type,""), entity.jour, entity.coefficient, entity.bareme);
    }
}
