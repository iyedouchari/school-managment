package com.school.management.filiere.service;

import com.school.management.common.repository.Catalog;
import com.school.management.common.service.CrudService;
import com.school.management.filiere.dto.FiliereDto;
import com.school.management.filiere.entity.Filiere;
import com.school.management.filiere.mapper.FiliereMapper;
import com.school.management.filiere.repository.FiliereRepository;
import com.school.management.utilisateur.entity.Utilisateur;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
@Transactional
public class FiliereService extends CrudService<Filiere,FiliereDto> {
    public FiliereService(Catalog db,FiliereRepository repository,FiliereMapper mapper){
        super(db,repository,mapper);
    }

    @Override
    protected void validate(Utilisateur user,Filiere row,Filiere old,FiliereDto input){
        // Field constraints are enforced by the DTO and unique database keys.
    }
}
