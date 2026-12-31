package com.school.management.enseignant.mapper;

import com.school.management.common.mapper.DtoMapper;
import com.school.management.enseignant.dto.EnseignantDto;
import com.school.management.enseignant.entity.Enseignant;
import org.springframework.stereotype.Component;

@Component
public class EnseignantMapper implements DtoMapper<Enseignant,EnseignantDto> {
    public Enseignant toEntity(EnseignantDto input) {
        var entity=new Enseignant();
        entity.utilisateur = input.utilisateur();
        entity.matricule = input.matricule();
        entity.nom = input.nom();
        entity.prenom = input.prenom();
        entity.specialite = input.specialite();
        entity.telephone = input.telephone();
        entity.dateEmbauche = input.dateEmbauche();
        return entity;
    }

    public EnseignantDto toDto(Enseignant entity) {
        return new EnseignantDto(entity.id, entity.utilisateur, entity.matricule, entity.nom, entity.prenom, entity.specialite, entity.telephone, entity.dateEmbauche);
    }
}
