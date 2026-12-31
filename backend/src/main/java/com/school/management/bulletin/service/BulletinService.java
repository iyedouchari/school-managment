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
import com.school.management.common.validation.Scope;
import com.school.management.dashboard.dto.Summary;
import org.springframework.data.domain.Sort;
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
    @Transactional(readOnly=true)
    public List<BulletinDto> list(Utilisateur user,String query,int page,int size){
        if(!"ENSEIGNANT".equals(user.role)) return super.list(user,query,page,size);
        require(page>=0 && size>0 && size<=500);
        var scope=new Scope(db,user);
        var q=query.toLowerCase(Locale.ROOT);
        // Search only the projected data so a query cannot reveal a private comment.
        return repository.findAll(Sort.by("id")).stream()
            .filter(scope::read)
            .map(b->teacherView(b,scope))
            .filter(Objects::nonNull)
            .filter(b->q.isBlank() || b.toString().toLowerCase(Locale.ROOT).contains(q))
            .skip((long)page*size).limit(size).toList();
    }

    @Transactional(readOnly=true)
    public byte[] pdf(Utilisateur user,Long id){
        var report=db.get(Bulletin.class,id);
        allow(new Scope(db,user).read(report) && !"ENSEIGNANT".equals(user.role));
        require("PUBLIE".equals(report.statut) && report.moyenne!=null);
        return ReportPdf.render(report);
    }

    private BulletinDto teacherView(Bulletin b,Scope scope){
        if(b.snapshot==null) return null;
        try {
            var summary=json.readValue(b.snapshot,Summary.class);
            if(summary==null || summary.subjects()==null) return null;
            var subjects=new LinkedHashMap<>(summary.subjects());
            subjects.keySet().retainAll(scope.courses);
            if(subjects.isEmpty()) return null;
            var snapshot=json.writeValueAsString(Map.of("subjects",subjects));
            return new BulletinDto(b.id,b.inscription,b.periode,null,"",b.statut,snapshot,null,b.publication,b.dateGeneration);
        } catch(com.fasterxml.jackson.core.JsonProcessingException ex){
            // Legacy reports without a usable subject breakdown cannot be shared safely.
            return null;
        }
    }

    @Override
    protected void validate(Utilisateur user,Bulletin b,Bulletin old,BulletinDto input){
        if(old!=null) require(java.util.Objects.equals(b.inscription,old.inscription));
        if(old!=null) require(java.util.Objects.equals(b.periode,old.periode));
        require(old==null || !old.statut.equals("PUBLIE"));
        require(Set.of("BROUILLON","VALIDE","PUBLIE").contains(b.statut));
        require(old!=null || b.statut.equals("BROUILLON"));
        if(old!=null && "VALIDE".equals(old.statut)){
            require("PUBLIE".equals(b.statut));
            b.moyenne=old.moyenne;
            b.details=old.details;
            b.appreciation=old.appreciation;
            b.snapshot=old.snapshot;
            b.dateGeneration=old.dateGeneration;
            b.publication=LocalDate.now();
        } else {
            // Existing clients can validate and publish a draft in one request.
            generate(b);
        }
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
        b.dateGeneration=LocalDateTime.now().truncatedTo(java.time.temporal.ChronoUnit.MICROS);
        b.moyenne=calc.result();
        require(b.moyenne!=null);
        int abs=0,late=0,justified=0;
        for(var a:db.all(Absence.class)) if(a.inscription.equals(i.id)){
            var s=db.get(Seance.class,a.seance);
            if(!s.annulee && within(s.debut.toLocalDate(),p.debut,p.fin)){
                if(a.statut.equals("ABSENT") || a.statut.equals("JUSTIFIE")){
                    abs++;
                    if(a.statut.equals("JUSTIFIE") || (a.justification!=null && !a.justification.isBlank())) justified++;
                }
                if(a.statut.equals("RETARD")) late++;
            }
        }
        b.publication="PUBLIE".equals(b.statut)?LocalDate.now():null;
        try { b.snapshot=json.writeValueAsString(dashboard.summary(i,p)); }
        catch(com.fasterxml.jackson.core.JsonProcessingException ex){throw new IllegalStateException(ex);}
        b.details=calc.details()+"Absences : "+abs+" (justifi\u00e9es : "+justified+") · Retards : "+late;
    }
    public void batch(Utilisateur user,List<BulletinDto> records){
        allow(user.role.equals("ADMIN"));
        require(!records.isEmpty());
        record Target(Long inscription,Long periode) {}
        var seen=new HashSet<Target>();
        for(var record:records){
            require(seen.add(new Target(record.inscription(),record.periode())));
            save(user,record.id(),record);
        }
    }
}
