package com.school.management.filiere.mapper;

import com.school.management.common.mapper.DtoMapper;
import com.school.management.filiere.dto.FiliereDto;
import com.school.management.filiere.entity.Filiere;
import org.springframework.stereotype.Component;

@Component
public class FiliereMapper implements DtoMapper<Filiere,FiliereDto> {
    public Filiere toEntity(FiliereDto input) {
        var entity=new Filiere();
        entity.nom = input.nom();
        entity.description = input.description();
        return entity;
    }

    public FiliereDto toDto(Filiere entity) {
        return new FiliereDto(entity.id, entity.nom, entity.description);
    }
}
