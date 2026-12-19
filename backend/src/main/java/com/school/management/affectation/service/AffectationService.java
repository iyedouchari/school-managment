package com.school.management.affectation.service;

import com.school.management.affectation.dto.AffectationDto;
import com.school.management.affectation.entity.Affectation;
import com.school.management.affectation.mapper.AffectationMapper;
import com.school.management.affectation.repository.AffectationRepository;
import com.school.management.common.repository.Catalog;
import com.school.management.common.service.CrudService;
import com.school.management.utilisateur.entity.Utilisateur;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import static com.school.management.common.validation.Rules.*;

@Service
@Transactional
public class AffectationService extends CrudService<Affectation,AffectationDto> {
    public AffectationService(Catalog db,AffectationRepository repository,AffectationMapper mapper){
        super(db,repository,mapper);
    }

    @Override
    protected void validate(Utilisateur user,Affectation a,Affectation old,AffectationDto input){
        if(old!=null) require(java.util.Objects.equals(a.enseignant,old.enseignant));
        if(old!=null) require(java.util.Objects.equals(a.classe,old.classe));
        if(old!=null) require(java.util.Objects.equals(a.matiere,old.matiere));
        require(!year(a.classe).cloture);
    }
}
