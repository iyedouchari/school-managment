package com.school.management.inscription.service;

import com.school.management.common.repository.Catalog;
import com.school.management.common.service.CrudService;
import com.school.management.inscription.dto.InscriptionDto;
import com.school.management.inscription.entity.Inscription;
import com.school.management.inscription.mapper.InscriptionMapper;
import com.school.management.inscription.repository.InscriptionRepository;
import com.school.management.utilisateur.entity.Utilisateur;
import java.util.*;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import static com.school.management.common.validation.Rules.*;

@Service
@Transactional
public class InscriptionService extends CrudService<Inscription,InscriptionDto> {
    public InscriptionService(Catalog db,InscriptionRepository repository,InscriptionMapper mapper){
        super(db,repository,mapper);
    }

    @Override
    protected void validate(Utilisateur user,Inscription i,Inscription old,InscriptionDto input){
        if(old!=null) require(java.util.Objects.equals(i.eleve,old.eleve));
        if(old!=null) require(java.util.Objects.equals(i.classe,old.classe));
        var y=year(i.classe);
        require(!y.cloture && within(i.entree,y.debut,y.fin) && Set.of("ACTIVE","CLOTUREE").contains(i.statut));
        if(i.statut.equals("ACTIVE")) for(var other:db.all(Inscription.class))
            if(!other.id.equals(i.id) && other.eleve.equals(i.eleve) && other.statut.equals("ACTIVE"))
                require(!year(other.classe).id.equals(y.id));
    }
}
