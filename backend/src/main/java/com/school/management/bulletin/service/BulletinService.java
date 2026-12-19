package com.school.management.bulletin.service;

import com.fasterxml.jackson.databind.*;
import com.school.management.absence.entity.Absence;
import com.school.management.affectation.entity.Affectation;
import com.school.management.bulletin.dto.BulletinDto;
import com.school.management.bulletin.entity.Bulletin;
import com.school.management.bulletin.mapper.BulletinMapper;
import com.school.management.bulletin.repository.BulletinRepository;
import com.school.management.common.repository.Catalog;
import com.school.management.common.service.CrudService;
import com.school.management.dashboard.service.DashboardService;
import com.school.management.emploidutemps.entity.Seance;
import com.school.management.evaluation.entity.Evaluation;
import com.school.management.inscription.entity.Inscription;
import com.school.management.matiere.entity.Matiere;
import com.school.management.note.entity.Note;
import com.school.management.periode.entity.Periode;
import com.school.management.utilisateur.entity.Utilisateur;
import java.time.*;
import java.util.*;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import static com.school.management.common.validation.Rules.*;

@Service
@Transactional
public class BulletinService extends CrudService<Bulletin,BulletinDto> {
    private final DashboardService dashboard;
    private final ObjectMapper json;
    public BulletinService(Catalog db,BulletinRepository repository,BulletinMapper mapper, DashboardService dashboard, ObjectMapper json){
        super(db,repository,mapper);
        this.dashboard=dashboard;
        this.json=json;
    }

    @Override
    protected void validate(Utilisateur user,Bulletin b,Bulletin old,BulletinDto input){
        if(old!=null) require(java.util.Objects.equals(b.inscription,old.inscription));
        if(old!=null) require(java.util.Objects.equals(b.periode,old.periode));
        require(old==null || !old.statut.equals("PUBLIE"));
        require(Set.of("BROUILLON","PUBLIE").contains(b.statut));
        require(old!=null || b.statut.equals("BROUILLON"));
        generate(b);
    }
    private void generate(Bulletin b){
        var p=db.get(Periode.class,b.periode);
        var i=db.get(Inscription.class,b.inscription);
        require(year(i.classe).id.equals(p.annee));
        ReportCalculator calc=new ReportCalculator();
        for(var n:db.all(Note.class)) if(n.inscription.equals(i.id)){
            var e=db.get(Evaluation.class,n.evaluation);
            if(!e.periode.equals(p.id)) continue;
            var a=db.get(Affectation.class,e.affectation);
            calc.add(a.id,db.get(Matiere.class,a.matiere).nom,a.coefficient,e.titre,n.valeur,e.bareme,e.coefficient);
        }
        b.moyenne=calc.result();
        require(b.moyenne!=null);
        int abs=0,late=0;
        for(var a:db.all(Absence.class)) if(a.inscription.equals(i.id)){
            var s=db.get(Seance.class,a.seance);
            if(!s.annulee && within(s.debut.toLocalDate(),p.debut,p.fin)){
                if(a.statut.equals("ABSENT")) abs++;
                if(a.statut.equals("RETARD")) late++;
            }
        }
        b.publication="PUBLIE".equals(b.statut)?LocalDate.now():null;
        try { b.snapshot=json.writeValueAsString(dashboard.summary(i,p)); }
        catch(com.fasterxml.jackson.core.JsonProcessingException ex){throw new IllegalStateException(ex);}
        b.details=calc.details()+"Absences : "+abs+" · Retards : "+late;
    }
    public void batch(Utilisateur user,List<BulletinDto> records){
        allow(user.role.equals("ADMIN"));
        for(var record:records) save(user,record.id(),record);
    }
}
