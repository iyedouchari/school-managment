package com.school.management.periode.service;

import com.school.management.anneescolaire.entity.Annee;
import com.school.management.common.repository.Catalog;
import com.school.management.common.service.CrudService;
import com.school.management.evaluation.entity.Evaluation;
import com.school.management.periode.dto.PeriodeDto;
import com.school.management.periode.entity.Periode;
import com.school.management.periode.mapper.PeriodeMapper;
import com.school.management.periode.repository.PeriodeRepository;
import com.school.management.utilisateur.entity.Utilisateur;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import static com.school.management.common.validation.Rules.*;

@Service
@Transactional
public class PeriodeService extends CrudService<Periode,PeriodeDto> {
    public PeriodeService(Catalog db,PeriodeRepository repository,PeriodeMapper mapper){
        super(db,repository,mapper);
    }

    @Override
    protected void validate(Utilisateur user,Periode p,Periode old,PeriodeDto input){
        if(old!=null) require(java.util.Objects.equals(p.annee,old.annee));
        var y=db.get(Annee.class,p.annee);
        require(!y.cloture && p.debut.isBefore(p.fin) && !p.debut.isBefore(y.debut) && !p.fin.isAfter(y.fin));
        for(var e:db.all(Evaluation.class)) if(e.periode.equals(p.id)) require(within(e.jour,p.debut,p.fin));
    }
}
