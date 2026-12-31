package com.school.management.matiere.mapper;

import com.school.management.common.mapper.DtoMapper;
import com.school.management.matiere.dto.MatiereDto;
import com.school.management.matiere.entity.Matiere;
import org.springframework.stereotype.Component;

@Component
public class MatiereMapper implements DtoMapper<Matiere,MatiereDto> {
    public Matiere toEntity(MatiereDto input) {
        var entity=new Matiere();
        entity.code = input.code();
        entity.nom = input.nom();
        entity.description = input.description();
        return entity;
    }

    public MatiereDto toDto(Matiere entity) {
        return new MatiereDto(entity.id, entity.code, entity.nom, entity.description);
    }
}
