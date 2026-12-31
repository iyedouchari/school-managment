package com.school.management.enseignant.service;

import com.school.management.common.repository.Catalog;
import com.school.management.common.service.CrudService;
import com.school.management.common.service.Matricule;
import com.school.management.enseignant.dto.EnseignantDto;
import com.school.management.enseignant.entity.Enseignant;
import com.school.management.enseignant.mapper.EnseignantMapper;
import com.school.management.enseignant.repository.EnseignantRepository;
import com.school.management.utilisateur.entity.Utilisateur;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import static com.school.management.common.validation.Rules.*;

@Service
@Transactional
public class EnseignantService extends CrudService<Enseignant,EnseignantDto> {
    public EnseignantService(Catalog db,EnseignantRepository repository,EnseignantMapper mapper){
        super(db,repository,mapper);
    }

    @Override
    protected void validate(Utilisateur user,Enseignant e,Enseignant old,EnseignantDto input){
        e.matricule=Matricule.assign(db,"ENS",e.utilisateur,
            old==null?null:old.matricule,input.matricule());
        if(old!=null) require(java.util.Objects.equals(e.utilisateur,old.utilisateur));
        require(db.get(Utilisateur.class,e.utilisateur).role.equals("ENSEIGNANT"));
    }
}
