package com.school.management.classe.mapper;

import com.school.management.classe.dto.ClasseDto;
import com.school.management.classe.entity.Classe;
import com.school.management.common.mapper.DtoMapper;
import org.springframework.stereotype.Component;

@Component
public class ClasseMapper implements DtoMapper<Classe,ClasseDto> {
    public Classe toEntity(ClasseDto input) {
        var entity=new Classe();
        entity.annee = input.annee();
        entity.niveau = input.niveau();
        entity.filiere = input.filiere();
        entity.nom = input.nom();
        entity.capacite = input.capacite();
        return entity;
    }

    public ClasseDto toDto(Classe entity) {
        return new ClasseDto(entity.id, entity.annee, entity.niveau, entity.filiere, entity.nom, entity.capacite);
    }
}
