package com.school.management.eleve.service;

import com.school.management.common.repository.Catalog;
import com.school.management.common.service.CrudService;
import com.school.management.common.service.Matricule;
import com.school.management.eleve.dto.EleveDto;
import com.school.management.eleve.entity.Eleve;
import com.school.management.eleve.mapper.EleveMapper;
import com.school.management.eleve.repository.EleveRepository;
import com.school.management.utilisateur.entity.Utilisateur;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import static com.school.management.common.validation.Rules.*;

@Service
@Transactional
public class EleveService extends CrudService<Eleve,EleveDto> {
    public EleveService(Catalog db,EleveRepository repository,EleveMapper mapper){
        super(db,repository,mapper);
    }

    @Override
    protected boolean archived(Eleve profile){
        return profile.utilisateur==null;
    }

    @Override
    protected void validate(Utilisateur user,Eleve e,Eleve old,EleveDto input){
        if(old==null) require(e.utilisateur!=null);
        e.matricule=Matricule.assign(db,"EL",e.utilisateur,
            old==null?null:old.matricule,input.matricule());
        if(old!=null) require(java.util.Objects.equals(e.utilisateur,old.utilisateur));
        if(e.utilisateur!=null) require(db.get(Utilisateur.class,e.utilisateur).role.equals("ELEVE"));
    }
}
