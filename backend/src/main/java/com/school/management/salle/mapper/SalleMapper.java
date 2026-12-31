package com.school.management.salle.mapper;

import com.school.management.common.mapper.DtoMapper;
import com.school.management.salle.dto.SalleDto;
import com.school.management.salle.entity.Salle;
import org.springframework.stereotype.Component;

@Component
public class SalleMapper implements DtoMapper<Salle,SalleDto> {
    public Salle toEntity(SalleDto input) {
        var entity=new Salle();
        entity.numero = input.numero();
        entity.capacite = input.capacite();
        entity.type = input.type();
        return entity;
    }

    public SalleDto toDto(Salle entity) {
        return new SalleDto(entity.id, entity.numero, entity.capacite, entity.type);
    }
}
