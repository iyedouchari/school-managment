package com.school.management.periode.mapper;

import com.school.management.common.mapper.DtoMapper;
import com.school.management.periode.dto.PeriodeDto;
import com.school.management.periode.entity.Periode;
import org.springframework.stereotype.Component;

@Component
public class PeriodeMapper implements DtoMapper<Periode,PeriodeDto> {
    public Periode toEntity(PeriodeDto input) {
        var entity=new Periode();
        entity.annee = input.annee();
        entity.nom = input.nom();
        entity.debut = input.debut();
        entity.fin = input.fin();
        entity.cloture = input.cloture();
        return entity;
    }

    public PeriodeDto toDto(Periode entity) {
        return new PeriodeDto(entity.id, entity.annee, entity.nom, entity.debut, entity.fin, entity.cloture);
    }
}
