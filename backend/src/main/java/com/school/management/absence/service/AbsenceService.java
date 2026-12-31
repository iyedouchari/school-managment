package com.school.management.absence.service;

import com.school.management.absence.dto.AbsenceDto;
import com.school.management.absence.dto.AbsenceEntry;
import com.school.management.absence.entity.Absence;
import com.school.management.absence.mapper.AbsenceMapper;
import com.school.management.absence.repository.AbsenceRepository;
import com.school.management.common.repository.Catalog;
import com.school.management.common.service.CrudService;
import com.school.management.emploidutemps.entity.Seance;
import com.school.management.utilisateur.entity.Utilisateur;
import java.util.*;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import static com.school.management.common.validation.Rules.*;

@Service
@Transactional
public class AbsenceService extends CrudService<Absence,AbsenceDto> {
    public AbsenceService(Catalog db,AbsenceRepository repository,AbsenceMapper mapper){
        super(db,repository,mapper);
    }

    @Override
    protected void validate(Utilisateur user,Absence a,Absence old,AbsenceDto input){
        a.dateSaisie=old==null?java.time.LocalDateTime.now().truncatedTo(java.time.temporal.ChronoUnit.MICROS):old.dateSaisie;
        if(old!=null) require(java.util.Objects.equals(a.seance,old.seance));
        if(old!=null) require(java.util.Objects.equals(a.inscription,old.inscription));
        var s=db.get(Seance.class,a.seance);
        enrolled(a.inscription,s.affectation);
        require(!s.annulee && Set.of("PRESENT","ABSENT","RETARD","JUSTIFIE").contains(a.statut));
    }
    public void batch(Utilisateur user,Long parentId,List<AbsenceEntry> rows){
        allow("ENSEIGNANT".equals(user.role));
        var seen=new java.util.HashSet<Long>();
        for(var row:rows){
            require(seen.add(row.inscription()));
            save(user,row.id(),new AbsenceDto(row.id(),parentId,row.inscription(),row.statut(),row.justification()));
        }
    }

    public AbsenceDto justify(Utilisateur user,Long id,String justification){
        db.lock();
        allow("ADMIN".equals(user.role));
        var a=db.get(Absence.class,id);
        require(!"PRESENT".equals(a.statut));
        require(justification!=null && !justification.isBlank() && justification.length()<=1000);
        a.statut="JUSTIFIE";
        a.justification=justification.strip();
        return mapper.toDto(repository.save(a));
    }
}
