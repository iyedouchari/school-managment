package com.school.management.inscription.mapper;

import com.school.management.common.mapper.DtoMapper;
import com.school.management.inscription.dto.InscriptionDto;
import com.school.management.inscription.entity.Inscription;
import org.springframework.stereotype.Component;

@Component
public class InscriptionMapper implements DtoMapper<Inscription,InscriptionDto> {
    public Inscription toEntity(InscriptionDto input) {
        var entity=new Inscription();
        entity.eleve = input.eleve();
        entity.classe = input.classe();
        entity.entree = input.entree();
        entity.statut = input.statut();
        return entity;
    }

    public InscriptionDto toDto(Inscription entity) {
        return new InscriptionDto(entity.id, entity.eleve, entity.classe, entity.entree, entity.statut);
    }
}
