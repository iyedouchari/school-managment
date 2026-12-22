package com.school.management.evaluation.service;

import com.school.management.affectation.entity.Affectation;
import com.school.management.common.repository.Catalog;
import com.school.management.common.service.CrudService;
import com.school.management.common.validation.Scope;
import com.school.management.evaluation.dto.EvaluationDto;
import com.school.management.evaluation.entity.Evaluation;
import com.school.management.evaluation.mapper.EvaluationMapper;
import com.school.management.evaluation.repository.EvaluationRepository;
import com.school.management.note.entity.Note;
import com.school.management.periode.entity.Periode;
import com.school.management.utilisateur.entity.Utilisateur;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import static com.school.management.common.validation.Rules.*;

@Service
@Transactional
public class EvaluationService extends CrudService<Evaluation,EvaluationDto> {
    public EvaluationService(Catalog db,EvaluationRepository repository,EvaluationMapper mapper){
        super(db,repository,mapper);
    }

    @Override
    protected void validate(Utilisateur user,Evaluation e,Evaluation old,EvaluationDto input){
        if(old!=null) require(java.util.Objects.equals(e.affectation,old.affectation));
        if(old!=null) require(java.util.Objects.equals(e.periode,old.periode));
        var p=db.get(Periode.class,e.periode);
        period(p,db.get(Affectation.class,e.affectation).classe);
        require(within(e.jour,p.debut,p.fin));
        for(var n:db.all(Note.class)) if(n.evaluation.equals(e.id)) require(n.valeur.compareTo(e.bareme)<=0);
    }
    @Transactional(readOnly=true)
    public EvaluationDto get(Utilisateur user,Long id){
        var entity=db.get(Evaluation.class,id);
        allow(new Scope(db,user).read(entity));
        return mapper.toDto(entity);
    }
    public void delete(Utilisateur user,Long id){
        db.lock();
        var entity=db.get(Evaluation.class,id);
        allow(new Scope(db,user).write(entity));
        period(db.get(Periode.class,entity.periode),db.get(Affectation.class,entity.affectation).classe);
        require(db.all(Note.class).stream().noneMatch(note->note.evaluation.equals(id)));
        repository.delete(entity);
    }
}
