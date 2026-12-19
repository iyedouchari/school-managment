package com.school.management.niveau.mapper;

import com.school.management.common.mapper.DtoMapper;
import com.school.management.niveau.dto.NiveauDto;
import com.school.management.niveau.entity.Niveau;
import org.springframework.stereotype.Component;

@Component
public class NiveauMapper implements DtoMapper<Niveau,NiveauDto> {
    public Niveau toEntity(NiveauDto input) {
        var entity=new Niveau();
        entity.nom = input.nom();
        return entity;
    }

    public NiveauDto toDto(Niveau entity) {
        return new NiveauDto(entity.id, entity.nom);
    }
}
