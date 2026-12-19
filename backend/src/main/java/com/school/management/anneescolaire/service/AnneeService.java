package com.school.management.anneescolaire.service;

import com.school.management.anneescolaire.dto.AnneeDto;
import com.school.management.anneescolaire.entity.Annee;
import com.school.management.anneescolaire.mapper.AnneeMapper;
import com.school.management.anneescolaire.repository.AnneeRepository;
import com.school.management.common.repository.Catalog;
import com.school.management.common.service.CrudService;
import com.school.management.periode.entity.Periode;
import com.school.management.utilisateur.entity.Utilisateur;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import static com.school.management.common.validation.Rules.*;

@Service
@Transactional
public class AnneeService extends CrudService<Annee,AnneeDto> {
    public AnneeService(Catalog db,AnneeRepository repository,AnneeMapper mapper){
        super(db,repository,mapper);
    }

    @Override
    protected void validate(Utilisateur user,Annee y,Annee old,AnneeDto input){
        require(y.debut.isBefore(y.fin));
        for(var p:db.all(Periode.class)) if(p.annee.equals(y.id))
            require(!p.debut.isBefore(y.debut) && !p.fin.isAfter(y.fin));
    }
}
