package com.school.management.utilisateur.service;

import com.school.management.affectation.dto.AffectationDto;
import com.school.management.affectation.service.AffectationService;
import com.school.management.anneescolaire.entity.Annee;
import com.school.management.classe.entity.Classe;
import com.school.management.common.repository.Catalog;
import com.school.management.eleve.dto.EleveDto;
import com.school.management.eleve.service.EleveService;
import com.school.management.enseignant.dto.EnseignantDto;
import com.school.management.enseignant.service.EnseignantService;
import com.school.management.inscription.dto.InscriptionDto;
import com.school.management.inscription.service.InscriptionService;
import com.school.management.matiere.entity.Matiere;
import com.school.management.utilisateur.dto.UtilisateurDto;
import com.school.management.utilisateur.entity.Utilisateur;
import jakarta.validation.Valid;
import jakarta.validation.constraints.*;
import java.math.BigDecimal;
import java.time.LocalDate;
import java.util.*;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import static com.school.management.common.validation.Rules.*;

@Service
@Transactional
public class CreationCompte {
    public record Cours(@NotNull Long classe,@NotNull Long matiere,
                        @NotNull @Positive @Digits(integer=10,fraction=4) BigDecimal coefficient){}
    public record Demande(@NotBlank @Size(max=100) String nom,@NotBlank @Size(max=100) String prenom,
            @NotBlank @Email @Size(max=254) String email,@NotBlank @Pattern(regexp="ELEVE|ENSEIGNANT|ADMIN") String role,
            @NotBlank @Size(min=10,max=72) String password,
            @Size(max=30) String matricule,@Size(max=30) String telephone,
            @Past LocalDate dateNaissance,@Size(max=500) String adresse,Long annee,Long classe,
            @Size(max=150) String specialite,@PastOrPresent LocalDate dateEmbauche,
            @Size(max=100) List<@NotNull @Valid Cours> affectations){}
    public record Resultat(String email,String matricule){}

    private final Catalog db;
    private final UtilisateurService users;
    private final EleveService students;
    private final EnseignantService teachers;
    private final InscriptionService enrollments;
    private final AffectationService assignments;

    public CreationCompte(Catalog db,UtilisateurService users,EleveService students,
            EnseignantService teachers,InscriptionService enrollments,AffectationService assignments){
        this.db=db;
        this.users=users;
        this.students=students;
        this.teachers=teachers;
        this.enrollments=enrollments;
        this.assignments=assignments;
    }

    public Resultat creer(Utilisateur actor,Demande d){
        allow("ADMIN".equals(actor.role));
        db.lock();
        if("ELEVE".equals(d.role())) require(d.annee()!=null && d.classe()!=null);
        var today=LocalDate.now();
        var user=users.save(actor,null,new UtilisateurDto(null,d.email(),d.role(),true,d.password(),
            d.prenom().strip(),d.nom().strip()));
        db.get(Utilisateur.class,user.id()).temporaire=true;
        if("ADMIN".equals(d.role())) return new Resultat(user.email(),null);

        require(d.telephone()!=null && d.telephone().matches("[+0-9 ()-]+")
                && d.telephone().replaceAll("[^0-9]","").length()>=8);
        if("ELEVE".equals(d.role())){
            require(d.dateNaissance()!=null && d.adresse()!=null && !d.adresse().isBlank());
            var schoolYear=db.get(Annee.class,d.annee());
            var group=db.get(Classe.class,d.classe());
            require(!schoolYear.cloture && group.annee.equals(schoolYear.id) && !today.isAfter(schoolYear.fin));
            var start=today.isBefore(schoolYear.debut)?schoolYear.debut:today;
            var pupil=students.save(actor,null,new EleveDto(null,user.id(),d.matricule(),user.nom(),user.prenom(),
                    d.dateNaissance(),d.telephone().strip(),d.adresse().strip()));
            enrollments.save(actor,null,new InscriptionDto(null,pupil.id(),group.id,start,"ACTIVE"));
            return new Resultat(user.email(),pupil.matricule());
        }
        require(d.specialite()!=null && !d.specialite().isBlank() && d.dateEmbauche()!=null);
        require(d.affectations()!=null && !d.affectations().isEmpty());
        var teacher=teachers.save(actor,null,new EnseignantDto(null,user.id(),d.matricule(),user.nom(),user.prenom(),
                d.specialite().strip(),d.telephone().strip(),d.dateEmbauche()));
        var seen=new HashSet<List<Long>>();
        for(var course:d.affectations()){
            require(seen.add(List.of(course.classe(),course.matiere())));
            var group=db.get(Classe.class,course.classe());
            var year=db.get(Annee.class,group.annee);
            require(!year.cloture && !today.isAfter(year.fin) && !d.dateEmbauche().isAfter(year.fin));
            db.get(Matiere.class,course.matiere());
            assignments.save(actor,null,new AffectationDto(null,teacher.id(),group.id,course.matiere(),course.coefficient()));
        }
        return new Resultat(user.email(),teacher.matricule());
    }
}
