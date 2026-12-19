package com.school.management.matiere.service;

import com.school.management.common.repository.Catalog;
import com.school.management.common.service.CrudService;
import com.school.management.matiere.dto.MatiereDto;
import com.school.management.matiere.entity.Matiere;
import com.school.management.matiere.mapper.MatiereMapper;
import com.school.management.matiere.repository.MatiereRepository;
import com.school.management.utilisateur.entity.Utilisateur;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
@Transactional
public class MatiereService extends CrudService<Matiere,MatiereDto> {
    public MatiereService(Catalog db,MatiereRepository repository,MatiereMapper mapper){
        super(db,repository,mapper);
    }

    @Override
    protected void validate(Utilisateur user,Matiere row,Matiere old,MatiereDto input){
        // Field constraints are enforced by the DTO and unique database keys.
    }
}
