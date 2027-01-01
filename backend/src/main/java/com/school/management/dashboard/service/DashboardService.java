package com.school.management.dashboard.service;

import com.school.management.absence.entity.Absence;
import com.school.management.bulletin.entity.Bulletin;
import com.school.management.dashboard.dto.Overview;
import com.school.management.emploidutemps.entity.Seance;
import com.school.management.affectation.entity.Affectation;
import com.school.management.bulletin.service.ReportCalculator;
import com.school.management.classe.entity.Classe;
import com.school.management.common.repository.Catalog;
import com.school.management.common.validation.Scope;
import com.school.management.dashboard.dto.Subject;
import com.school.management.dashboard.dto.Summary;
import com.school.management.eleve.entity.Eleve;
import com.school.management.enseignant.entity.Enseignant;
import com.school.management.evaluation.entity.Evaluation;
import com.school.management.inscription.entity.Inscription;
import com.school.management.matiere.entity.Matiere;
import com.school.management.note.entity.Note;
import com.school.management.periode.entity.Periode;
import com.school.management.utilisateur.entity.Utilisateur;
import java.math.*;
import java.util.*;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import static com.school.management.common.validation.Rules.*;

@Service
@Transactional(readOnly=true)
public class DashboardService {
    private final Catalog db;
    public DashboardService(Catalog db){this.db=db;}
    private BigDecimal mean(Collection<BigDecimal> values){
        return values.isEmpty()?null:values.stream().reduce(BigDecimal.ZERO,BigDecimal::add)
            .divide(BigDecimal.valueOf(values.size()),2,RoundingMode.HALF_UP);
    }
    public Overview overview(Utilisateur user){
        var scope=new Scope(db,user);
        Map<Long,Evaluation> exams=new HashMap<>();
        for(var e:db.all(Evaluation.class)) if(scope.read(e)) exams.put(e.id,e);

        Map<Long,Set<Long>> entered=new HashMap<>();
        Map<Long,ReportCalculator> results=new HashMap<>();
        int count=0;
        for(var n:db.all(Note.class)){
            if(!scope.read(n)) continue;
            // A student's own historical marks remain visible after class access ends.
            var e=db.get(Evaluation.class,n.evaluation);
            var a=db.get(Affectation.class,e.affectation);
            entered.computeIfAbsent(e.id,k->new HashSet<>()).add(n.inscription);
            // The student dashboard combines all visible enrollments across periods.
            var key=scope.admin || scope.teacher ? n.inscription : user.id;
            results.computeIfAbsent(key,k->new ReportCalculator())
                .add(a.id,"",a.coefficient,"",n.valeur,e.bareme,e.coefficient);
            count++;
        }
        long pending=0;
        if(scope.teacher){
            Map<Long,List<Long>> roster=new HashMap<>();
            for(var i:db.all(Inscription.class)) if(scope.read(i) && "ACTIVE".equals(i.statut))
                roster.computeIfAbsent(i.classe,k->new ArrayList<>()).add(i.id);
            for(var e:exams.values()){
                var ids=entered.getOrDefault(e.id,Set.of());
                var classe=db.get(Affectation.class,e.affectation).classe;
                pending+=roster.getOrDefault(classe,List.of()).stream().filter(id->!ids.contains(id)).count();
            }
        }
        int present=0,absent=0,late=0,justified=0;
        for(var r:db.all(Absence.class)){
            if(!scope.read(r) || db.get(Seance.class,r.seance).annulee) continue;
            switch(r.statut){
                case "PRESENT" -> present++;
                case "ABSENT" -> {
                    absent++;
                    if(r.justification!=null && !r.justification.isBlank()) justified++;
                }
                case "JUSTIFIE" -> { absent++; justified++; }
                case "RETARD" -> late++;
            }
        }
        long drafts=0,published=0,validated=0;
        if(!scope.teacher) for(var b:db.all(Bulletin.class)) if(scope.read(b)){
            if("PUBLIE".equals(b.statut)) published++;
            else if("VALIDE".equals(b.statut)) validated++;
            else drafts++;
        }
        var average=mean(results.values().stream().map(ReportCalculator::result).toList());
        return new Overview(average,count,pending,present,absent,late,drafts,published,validated,justified);
    }

    public Summary summary(Inscription target,Periode p){
        Map<Long,ReportCalculator> totals=new HashMap<>();
        Map<Long,Map<Long,ReportCalculator>> courses=new LinkedHashMap<>();
        Map<Long,List<String>> comments=new HashMap<>();
        for(Note n:db.all(Note.class)){
            var i=db.get(Inscription.class,n.inscription);
            if(!i.classe.equals(target.classe)) continue;
            var e=db.get(Evaluation.class,n.evaluation);
            if(!p.id.equals(e.periode)) continue;
            var a=db.get(Affectation.class,e.affectation);
            var students=courses.computeIfAbsent(a.id,k->new HashMap<>());
            for(var group:List.of(students,totals)){
                group.computeIfAbsent(i.id,k->new ReportCalculator())
                    .add(a.id,"",a.coefficient,"",n.valeur,e.bareme,e.coefficient);
            }
            if(i.id.equals(target.id) && n.commentaire!=null)
                comments.computeIfAbsent(a.id,k->new ArrayList<>()).add(n.commentaire);
        }
        Map<Long,Subject> lines=new LinkedHashMap<>();
        courses.forEach((id,students)->{
            if(!students.containsKey(target.id)) return;
            var a=db.get(Affectation.class,id);
            var t=db.get(Enseignant.class,a.enseignant);
            var values=students.values().stream().map(ReportCalculator::result).toList();
            lines.put(id,new Subject(db.get(Matiere.class,a.matiere).nom,t.prenom+" "+t.nom,a.coefficient,
                students.get(target.id).result(),mean(values),Collections.min(values),Collections.max(values),
                String.join(" · ",comments.getOrDefault(id,List.of()))));
        });
        var values=totals.values().stream().map(ReportCalculator::result).toList();
        var own=totals.get(target.id);
        int rank=own==null?0:1+(int)values.stream().filter(v->v.compareTo(own.result())>0).count();
        return new Summary(target.id,p.id,mean(values),rank,values.size(),lines);
    }

    public List<Summary> stats(Utilisateur user){
        allow(user.role.equals("ELEVE"));
        var scope=new Scope(db,user);
        List<Summary> out=new ArrayList<>();
        for(var id:scope.registrations){
            var i=db.get(Inscription.class,id);
            for(var p:db.all(Periode.class))
                if(p.annee.equals(db.get(Classe.class,i.classe).annee)) out.add(summary(i,p));
        }
        return out;
    }
    public Map<Long,String> contacts(Utilisateur user){
        allow(user.role.equals("ENSEIGNANT"));
        var scope=new Scope(db,user);
        Map<Long,String> result=new HashMap<>();
        for(var id:scope.students){
            var e=db.get(Eleve.class,id);
            if(e.utilisateur!=null) result.put(id,db.get(Utilisateur.class,e.utilisateur).email);
        }
        return result;
    }
}
