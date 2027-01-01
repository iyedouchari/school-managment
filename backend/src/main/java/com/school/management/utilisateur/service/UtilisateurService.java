package com.school.management.utilisateur.service;

import com.school.management.auth.service.AuthService;
import com.school.management.common.repository.Catalog;
import com.school.management.common.service.CrudService;
import com.school.management.eleve.entity.Eleve;
import com.school.management.enseignant.entity.Enseignant;
import com.school.management.utilisateur.dto.UtilisateurDto;
import com.school.management.utilisateur.entity.Utilisateur;
import com.school.management.utilisateur.mapper.UtilisateurMapper;
import com.school.management.utilisateur.repository.UtilisateurRepository;
import com.school.management.eleve.repository.EleveRepository;
import com.school.management.enseignant.repository.EnseignantRepository;
import org.springframework.http.HttpStatus;
import org.springframework.web.server.ResponseStatusException;
import com.school.management.inscription.repository.InscriptionRepository;
import com.school.management.affectation.repository.AffectationRepository;
import java.util.*;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import static com.school.management.common.validation.Rules.*;

@Service
@Transactional
public class UtilisateurService extends CrudService<Utilisateur,UtilisateurDto> {
    private final AuthService accounts;
    private final InscriptionRepository enrollments;
    private final AffectationRepository assignments;
    private final EleveRepository students;
    private final EnseignantRepository teachers;

    public UtilisateurService(Catalog db,UtilisateurRepository repository,UtilisateurMapper mapper,
            AuthService accounts,EleveRepository students,EnseignantRepository teachers,
            InscriptionRepository enrollments,AffectationRepository assignments){
        super(db,repository,mapper);
        this.accounts=accounts;
        this.enrollments=enrollments;
        this.assignments=assignments;
        this.students=students;
        this.teachers=teachers;
    }

    @Override
    public void removeAsAdmin(Utilisateur actor,Long id){
        removeAccount(actor,id,null);
    }

    public void removeWithProfile(Utilisateur actor,Long id,Long dossierId){
        require(dossierId!=null);
        removeAccount(actor,id,dossierId);
    }

    private void removeAccount(Utilisateur actor,Long id,Long expectedProfile){
        allow("ADMIN".equals(actor.role));
        require(!actor.id.equals(id));
        db.lock();
        var account=db.get(Utilisateur.class,id);
        var student=students.findByUtilisateur(id).orElse(null);
        var teacher=teachers.findByUtilisateur(id).orElse(null);
        if(student!=null){
            require("ELEVE".equals(account.role) && teacher==null);
            require(expectedProfile==null || student.id.equals(expectedProfile));
            enrollments.deleteWithoutHistory(student.id);
            if(enrollments.existsByEleve(student.id)) student.utilisateur=null;
            else students.delete(student);
            students.flush();
        }else if(teacher!=null){
            require("ENSEIGNANT".equals(account.role));
            require(expectedProfile==null || teacher.id.equals(expectedProfile));
            assignments.deleteWithoutHistory(teacher.id);
            if(assignments.existsByEnseignant(teacher.id)) teacher.utilisateur=null;
            else teachers.delete(teacher);
            teachers.flush();
        }else require(expectedProfile==null);
        repository.delete(account);
        repository.flush();
    }

    @Override
    protected void validate(Utilisateur user,Utilisateur u,Utilisateur old,UtilisateurDto input){
        allow(!user.id.equals(u.id));
        require(Set.of("ADMIN","ENSEIGNANT","ELEVE").contains(u.role));
        u.email=u.email.strip().toLowerCase(Locale.ROOT);
        require(u.email.matches("[^@\\s]+@[^@\\s]+"));
        if(db.all(Utilisateur.class).stream().anyMatch(other ->
                !other.id.equals(u.id) && other.email.equalsIgnoreCase(u.email)))
            throw new ResponseStatusException(HttpStatus.CONFLICT);
        if(old!=null){
            if(Set.of("EN_ATTENTE","REFUSE","PREINSCRIT").contains(old.statut())){
                require(!u.actif && old.role.equals(u.role) && old.email.equals(u.email));
                if("PREINSCRIT".equals(old.statut())){
                    require(u.prenom!=null && !u.prenom.isBlank() && u.nom!=null && !u.nom.isBlank());
                }
                u.etat=old.statut();
                u.motifRefus=old.motifRefus;
                u.activationHash=old.activationHash;
                u.activationExpiration=old.activationExpiration;
            }else u.etat=u.actif?"ACTIF":"DESACTIVE";
            if(u.nom==null && u.prenom==null){
                u.nom=old.nom;
                u.prenom=old.prenom;
            }
            if(!old.role.equals(u.role)){
                require(db.all(Eleve.class).stream().noneMatch(e->u.id.equals(e.utilisateur)));
                require(db.all(Enseignant.class).stream().noneMatch(e->u.id.equals(e.utilisateur)));
            }
            u.dateModification=java.time.LocalDateTime.now();
            u.hash=old.hash;
            u.temporaire=old.temporaire;
            boolean changed=!old.email.equals(u.email) || !old.role.equals(u.role) || !old.actif.equals(u.actif);
            u.revision=changed?old.revision+1:old.revision;
            u.resetHash=changed?null:old.resetHash;
            u.resetExpiration=changed?null:old.resetExpiration;
        }else{
            if(input.password()==null && !"ADMIN".equals(u.role)){
                require(!u.actif && u.prenom!=null && !u.prenom.isBlank() && u.nom!=null && !u.nom.isBlank());
                u.etat="PREINSCRIT";
                u.hash=accounts.hash(UUID.randomUUID().toString());
            }else{
                u.hash=accounts.hash(input.password());
                u.etat=u.actif?"ACTIF":"DESACTIVE";
            }
            u.revision=0;
        }
    }
    @Override
    public List<UtilisateurDto> list(Utilisateur user,String q,int page,int size){
        allow("ADMIN".equals(user.role));
        return super.list(user,q,page,size);
    }
}
