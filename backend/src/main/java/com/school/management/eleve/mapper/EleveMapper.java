package com.school.management.eleve.mapper;

import com.school.management.common.mapper.DtoMapper;
import com.school.management.eleve.dto.EleveDto;
import com.school.management.eleve.entity.Eleve;
import org.springframework.stereotype.Component;

@Component
public class EleveMapper implements DtoMapper<Eleve,EleveDto> {
    public Eleve toEntity(EleveDto input) {
        var entity=new Eleve();
        entity.utilisateur = input.utilisateur();
        entity.matricule = input.matricule();
        entity.nom = input.nom();
        entity.prenom = input.prenom();
        entity.dateNaissance = input.dateNaissance();
        entity.telephone = input.telephone();
        entity.adresse = input.adresse();
        return entity;
    }

    public EleveDto toDto(Eleve entity) {
        return new EleveDto(entity.id, entity.utilisateur, entity.matricule, entity.nom, entity.prenom, entity.dateNaissance, entity.telephone, entity.adresse);
    }
}
