package com.school.management.note.service;

import com.school.management.affectation.entity.Affectation;
import com.school.management.common.repository.Catalog;
import com.school.management.common.service.CrudService;
import com.school.management.evaluation.entity.Evaluation;
import com.school.management.note.dto.NoteDto;
import com.school.management.note.dto.NoteEntry;
import com.school.management.note.entity.Note;
import com.school.management.note.mapper.NoteMapper;
import com.school.management.note.repository.NoteRepository;
import com.school.management.periode.entity.Periode;
import com.school.management.utilisateur.entity.Utilisateur;
import java.util.*;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import static com.school.management.common.validation.Rules.*;

@Service
@Transactional
public class NoteService extends CrudService<Note,NoteDto> {
    public NoteService(Catalog db,NoteRepository repository,NoteMapper mapper){
        super(db,repository,mapper);
    }

    @Override
    protected void validate(Utilisateur user,Note n,Note old,NoteDto input){
        n.dateSaisie=old==null?java.time.LocalDateTime.now().truncatedTo(java.time.temporal.ChronoUnit.MICROS):old.dateSaisie;
        if(old!=null) require(java.util.Objects.equals(n.evaluation,old.evaluation));
        if(old!=null) require(java.util.Objects.equals(n.inscription,old.inscription));
        var e=db.get(Evaluation.class,n.evaluation);
        enrolled(n.inscription,e.affectation);
        period(db.get(Periode.class,e.periode),db.get(Affectation.class,e.affectation).classe);
        require(n.valeur.signum()>=0 && n.valeur.compareTo(e.bareme)<=0);
    }
    public void batch(Utilisateur user,Long parentId,List<NoteEntry> rows){
        allow("ENSEIGNANT".equals(user.role));
        var seen=new java.util.HashSet<Long>();
        for(var row:rows){
            require(seen.add(row.inscription()));
            save(user,row.id(),new NoteDto(row.id(),parentId,row.inscription(),row.valeur(),row.commentaire()));
        }
    }
}
