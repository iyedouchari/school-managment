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
import java.util.*;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import static com.school.management.common.validation.Rules.*;

@Service
@Transactional
public class UtilisateurService extends CrudService<Utilisateur,UtilisateurDto> {
    private final AuthService accounts;
    public UtilisateurService(Catalog db,UtilisateurRepository repository,UtilisateurMapper mapper, AuthService accounts){
        super(db,repository,mapper);
        this.accounts=accounts;
    }

    @Override
    protected void validate(Utilisateur user,Utilisateur u,Utilisateur old,UtilisateurDto input){
        allow(!user.id.equals(u.id));
        require(Set.of("ADMIN","ENSEIGNANT","ELEVE").contains(u.role));
        u.email=u.email.strip().toLowerCase(Locale.ROOT);
        require(u.email.matches("[^@\\s]+@[^@\\s]+"));
        require(db.all(Utilisateur.class).stream().noneMatch(other ->
            !other.id.equals(u.id) && other.email.equalsIgnoreCase(u.email)));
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
                require(db.all(Eleve.class).stream().noneMatch(e->e.utilisateur.equals(u.id)));
                require(db.all(Enseignant.class).stream().noneMatch(e->e.utilisateur.equals(u.id)));
            }
            u.dateModification=java.time.LocalDateTime.now();
            u.hash=old.hash;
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
