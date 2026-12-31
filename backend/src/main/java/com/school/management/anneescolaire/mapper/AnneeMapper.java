package com.school.management.anneescolaire.mapper;

import com.school.management.anneescolaire.dto.AnneeDto;
import com.school.management.anneescolaire.entity.Annee;
import com.school.management.common.mapper.DtoMapper;
import org.springframework.stereotype.Component;

@Component
public class AnneeMapper implements DtoMapper<Annee,AnneeDto> {
    public Annee toEntity(AnneeDto input) {
        var entity=new Annee();
        entity.libelle = input.libelle();
        entity.debut = input.debut();
        entity.fin = input.fin();
        entity.cloture = input.cloture();
        entity.actif = input.actif();
        return entity;
    }

    public AnneeDto toDto(Annee entity) {
        return new AnneeDto(entity.id, entity.libelle, entity.debut, entity.fin, entity.cloture, entity.actif);
    }
}
