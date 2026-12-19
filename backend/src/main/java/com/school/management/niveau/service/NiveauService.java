package com.school.management.niveau.service;

import com.school.management.common.repository.Catalog;
import com.school.management.common.service.CrudService;
import com.school.management.niveau.dto.NiveauDto;
import com.school.management.niveau.entity.Niveau;
import com.school.management.niveau.mapper.NiveauMapper;
import com.school.management.niveau.repository.NiveauRepository;
import com.school.management.utilisateur.entity.Utilisateur;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
@Transactional
public class NiveauService extends CrudService<Niveau,NiveauDto> {
    public NiveauService(Catalog db,NiveauRepository repository,NiveauMapper mapper){
        super(db,repository,mapper);
    }

    @Override
    protected void validate(Utilisateur user,Niveau row,Niveau old,NiveauDto input){
        // Field constraints are enforced by the DTO and unique database keys.
    }
}
