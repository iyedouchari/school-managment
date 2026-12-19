package com.school.management.salle.service;

import com.school.management.common.repository.Catalog;
import com.school.management.common.service.CrudService;
import com.school.management.salle.dto.SalleDto;
import com.school.management.salle.entity.Salle;
import com.school.management.salle.mapper.SalleMapper;
import com.school.management.salle.repository.SalleRepository;
import com.school.management.utilisateur.entity.Utilisateur;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
@Transactional
public class SalleService extends CrudService<Salle,SalleDto> {
    public SalleService(Catalog db,SalleRepository repository,SalleMapper mapper){
        super(db,repository,mapper);
    }

    @Override
    protected void validate(Utilisateur user,Salle row,Salle old,SalleDto input){
        // Field constraints are enforced by the DTO and unique database keys.
    }
}
