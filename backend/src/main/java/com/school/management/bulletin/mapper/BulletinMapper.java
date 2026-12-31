package com.school.management.bulletin.mapper;

import com.school.management.bulletin.dto.BulletinDto;
import com.school.management.bulletin.entity.Bulletin;
import com.school.management.common.mapper.DtoMapper;
import org.springframework.stereotype.Component;

@Component
public class BulletinMapper implements DtoMapper<Bulletin,BulletinDto> {
    public Bulletin toEntity(BulletinDto input) {
        var entity=new Bulletin();
        entity.inscription = input.inscription();
        entity.periode = input.periode();
        entity.statut = input.statut();
        entity.appreciation = input.appreciation();
        return entity;
    }

    public BulletinDto toDto(Bulletin entity) {
        return new BulletinDto(entity.id, entity.inscription, entity.periode, entity.moyenne, java.util.Objects.toString(entity.details,""), entity.statut, entity.snapshot, entity.appreciation, entity.publication,entity.dateGeneration);
    }
}
