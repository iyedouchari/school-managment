package com.school.management.utilisateur.mapper;

import com.school.management.common.mapper.DtoMapper;
import com.school.management.utilisateur.dto.UtilisateurDto;
import com.school.management.utilisateur.entity.Utilisateur;
import org.springframework.stereotype.Component;

@Component
public class UtilisateurMapper implements DtoMapper<Utilisateur,UtilisateurDto> {
    public Utilisateur toEntity(UtilisateurDto input) {
        var entity=new Utilisateur();
        entity.email = input.email();
        entity.role = input.role();
        entity.actif = input.actif();
        entity.prenom = input.prenom();
        entity.nom = input.nom();
        return entity;
    }

    public UtilisateurDto toDto(Utilisateur entity) {
        return new UtilisateurDto(entity.id, entity.email, entity.role, entity.actif, null, entity.prenom, entity.nom, entity.statut(), entity.motifRefus);
    }
}
