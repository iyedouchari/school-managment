package com.school.management.ressource.mapper;

import com.school.management.common.mapper.DtoMapper;
import com.school.management.ressource.dto.RessourceDto;
import com.school.management.ressource.entity.Ressource;
import org.springframework.stereotype.Component;

@Component
public class RessourceMapper implements DtoMapper<Ressource,RessourceDto> {
    public Ressource toEntity(RessourceDto input) {
        var entity=new Ressource();
        entity.affectation = input.affectation();
        entity.titre = input.titre();
        entity.type = input.type();
        entity.modeDevoir = input.modeDevoir();
        entity.consignes = input.consignes();
        entity.echeance = input.echeance();
        entity.fichierUrl=input.fichierUrl();
        return entity;
    }

    public RessourceDto toDto(Ressource entity) {
        return new RessourceDto(entity.id, entity.affectation, entity.titre, entity.type, entity.modeDevoir, entity.consignes, entity.echeance, null, entity.isDocument(),entity.fichierUrl,entity.dateAjout);
    }
}
