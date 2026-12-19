package com.school.management.common.validation;

import com.school.management.absence.entity.Absence;
import com.school.management.affectation.entity.Affectation;
import com.school.management.anneescolaire.entity.Annee;
import com.school.management.bulletin.entity.Bulletin;
import com.school.management.classe.entity.Classe;
import com.school.management.common.entity.Row;
import com.school.management.common.repository.Catalog;
import com.school.management.eleve.entity.Eleve;
import com.school.management.emploidutemps.entity.Seance;
import com.school.management.enseignant.entity.Enseignant;
import com.school.management.evaluation.entity.Evaluation;
import com.school.management.filiere.entity.Filiere;
import com.school.management.inscription.entity.Inscription;
import com.school.management.matiere.entity.Matiere;
import com.school.management.niveau.entity.Niveau;
import com.school.management.note.entity.Note;
import com.school.management.periode.entity.Periode;
import com.school.management.ressource.entity.Ressource;
import com.school.management.salle.entity.Salle;
import com.school.management.utilisateur.entity.Utilisateur;
import java.util.*;

public final class Scope {
    public final Catalog db;
    public final boolean admin,teacher;
    public final Set<Long> classes=new HashSet<>(), courses=new HashSet<>(), students=new HashSet<>(), registrations=new HashSet<>(), teachers=new HashSet<>();

    public Scope(Catalog db,Utilisateur user){
        this.db=db;
        admin=user.role.equals("ADMIN");
        teacher=user.role.equals("ENSEIGNANT");
        if(admin) return;
        if(teacher){
            for(var e:db.all(Enseignant.class)) if(e.utilisateur.equals(user.id)) teachers.add(e.id);
            for(var a:db.all(Affectation.class)) if(teachers.contains(a.enseignant)){
                classes.add(a.classe); courses.add(a.id);
            }
            for(var i:db.all(Inscription.class)) if(classes.contains(i.classe)){
                students.add(i.eleve); registrations.add(i.id);
            }
        } else {
            for(var e:db.all(Eleve.class)) if(e.utilisateur.equals(user.id)) students.add(e.id);
            for(var i:db.all(Inscription.class)) if(students.contains(i.eleve)){
                registrations.add(i.id);
                if("ACTIVE".equals(i.statut)) classes.add(i.classe);
            }
            for(var a:db.all(Affectation.class)) if(classes.contains(a.classe)){
                courses.add(a.id); teachers.add(a.enseignant);
            }
        }
    }
    public boolean read(Row r){
        if(admin) return true;
        if(r instanceof Utilisateur) return false;
        if(r instanceof Eleve) return students.contains(r.id);
        if(r instanceof Enseignant) return teachers.contains(r.id);
        if(r instanceof Classe) return classes.contains(r.id);
        if(r instanceof Affectation) return courses.contains(r.id);
        if(r instanceof Inscription) return registrations.contains(r.id);
        if(r instanceof Seance s) return courses.contains(s.affectation);
        if(r instanceof Evaluation e) return courses.contains(e.affectation);
        if(r instanceof Ressource f) return courses.contains(f.affectation);
        if(r instanceof Note n) return registrations.contains(n.inscription) && (!teacher || read(db.get(Evaluation.class,n.evaluation)));
        if(r instanceof Absence a) return registrations.contains(a.inscription) && (!teacher || read(db.get(Seance.class,a.seance)));
        if(r instanceof Bulletin b) return registrations.contains(b.inscription) && (teacher || b.statut.equals("PUBLIE"));
        return r instanceof Salle || r instanceof Niveau || r instanceof Filiere || r instanceof Matiere || r instanceof Annee || r instanceof Periode;
    }
    public boolean write(Row r){
        if(r instanceof Evaluation || r instanceof Ressource || r instanceof Note || r instanceof Absence)
            return teacher && read(r);
        return admin;
    }
}
