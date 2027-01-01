package com.school.management.auth.service;

import com.school.management.auth.dto.Change;
import com.school.management.auth.dto.Credentials;
import com.school.management.security.JwtService;
import com.school.management.utilisateur.entity.Utilisateur;
import com.school.management.utilisateur.repository.UtilisateurRepository;
import java.util.*;
import com.school.management.eleve.entity.Eleve;
import com.school.management.enseignant.entity.Enseignant;
import com.school.management.inscription.entity.Inscription;
import com.school.management.affectation.entity.Affectation;
import com.school.management.anneescolaire.entity.Annee;
import com.school.management.classe.entity.Classe;
import static com.school.management.common.validation.Rules.*;
import org.springframework.http.HttpStatus;
import org.springframework.security.oauth2.jwt.Jwt;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;
import org.springframework.boot.*;
import org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder;

@Service
@Transactional
public class AuthService implements ApplicationRunner {
    private final com.school.management.common.repository.Catalog catalog;
    final UtilisateurRepository users;
    final BCryptPasswordEncoder passwords;
    final JwtService jwt;
    public AuthService(UtilisateurRepository users, BCryptPasswordEncoder passwords, JwtService jwt,
        com.school.management.common.repository.Catalog catalog){
        this.catalog=catalog;
        this.users=users; this.passwords=passwords; this.jwt=jwt;
    }
    
    public void run(ApplicationArguments args){
        catalog.verifyWriteLock();
    }
    public String hash(String password){
        if(password==null || password.isBlank() || password.length()<10 || password.getBytes(java.nio.charset.StandardCharsets.UTF_8).length>72)
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST);
        return passwords.encode(password);
    }
    public Utilisateur create(Credentials c,String role,boolean active){
        catalog.lock();
        if(users.findByEmailIgnoreCase(c.email().strip())!=null) throw new ResponseStatusException(HttpStatus.CONFLICT);
        Utilisateur u=new Utilisateur();
        u.email=c.email().strip().toLowerCase(Locale.ROOT);
        u.hash=hash(c.password()); u.role=role; u.actif=active; u.revision=0;
        return users.save(u);
    }
    public Utilisateur requestAccount(Credentials c,String first,String last,String role,String code){
        if(!Set.of("ELEVE","ENSEIGNANT").contains(role)) throw new ResponseStatusException(HttpStatus.BAD_REQUEST);
        if(code!=null && !code.isBlank()){
            catalog.lock();
            var existing=users.findByEmailIgnoreCase(c.email().strip());
            require(existing!=null && "PREINSCRIT".equals(existing.statut()) && role.equals(existing.role)
                && existing.activationHash!=null && existing.activationExpiration!=null
                && existing.activationExpiration.isAfter(java.time.LocalDateTime.now())
                && passwords.matches(code.strip(),existing.activationHash)
                && first.strip().equalsIgnoreCase(existing.prenom) && last.strip().equalsIgnoreCase(existing.nom));
            checkFile(existing);
            existing.hash=hash(c.password());
            activate(existing);
            return existing;
        }
        var user=create(c,role,false);
        user.etat="EN_ATTENTE";
        user.prenom=first.strip();
        user.nom=last.strip();
        return user;
    }

    public void register(Credentials c){
        create(c,"ELEVE",false).etat="EN_ATTENTE";
    }
    public Map<String,Object> login(Credentials c){
        return login(c,null);
    }

    public Map<String,Object> login(Credentials c,String replacement){
        if(replacement!=null) catalog.lock();
        var u=users.findByEmailIgnoreCase(c.email().strip().toLowerCase(Locale.ROOT));
        if(c.password().getBytes(java.nio.charset.StandardCharsets.UTF_8).length>72
                || u==null || !passwords.matches(c.password(),u.hash))
            throw new org.springframework.security.authentication.BadCredentialsException("Identifiants incorrects");
        if(!u.autorise()) throw new LoginDenied(u.statut());
        if(Boolean.TRUE.equals(u.temporaire)){
            if(replacement==null) return Map.of("changeRequired",true);
            require(!passwords.matches(replacement,u.hash));
            u.hash=hash(replacement);
            u.temporaire=false;
            invalidate(u);
        }else require(replacement==null);
        return Map.of("user",u,"token",jwt.issue(u));
    }
    public static class LoginDenied extends RuntimeException {
        public final String status;
        LoginDenied(String status){this.status=status;}
    }

    private boolean open(Long year){
        return !catalog.get(Annee.class,year).cloture;
    }

    private void checkFile(Utilisateur user){
        require(user.nom!=null && user.prenom!=null);
        if("ELEVE".equals(user.role)){
            var student=catalog.all(Eleve.class).stream().filter(e->user.id.equals(e.utilisateur))
                .findFirst().orElseThrow(()->new ResponseStatusException(HttpStatus.CONFLICT));
            require(student.nom.equalsIgnoreCase(user.nom) && student.prenom.equalsIgnoreCase(user.prenom));
            require(catalog.all(Inscription.class).stream().anyMatch(i->student.id.equals(i.eleve)
                && "ACTIVE".equals(i.statut) && open(i.annee)));
        }else{
            require("ENSEIGNANT".equals(user.role));
            var teacher=catalog.all(Enseignant.class).stream().filter(e->user.id.equals(e.utilisateur))
                .findFirst().orElseThrow(()->new ResponseStatusException(HttpStatus.CONFLICT));
            require(teacher.nom.equalsIgnoreCase(user.nom) && teacher.prenom.equalsIgnoreCase(user.prenom));
            require(teacher.specialite!=null && !teacher.specialite.isBlank());
            require(catalog.all(Affectation.class).stream().anyMatch(a->teacher.id.equals(a.enseignant)
                && open(catalog.get(Classe.class,a.classe).annee)));
        }
    }

    private void activate(Utilisateur u){
        u.actif=true;
        u.etat="ACTIF";
        u.activationHash=null;
        u.activationExpiration=null;
        invalidate(u);
    }

    public Map<String,String> decide(Jwt token,Long id,String action,String reason){
        catalog.lock();
        allow("ADMIN".equals(current(token).role));
        var user=catalog.get(Utilisateur.class,id);
        require(!user.actif && !"ADMIN".equals(user.role));
        if("code".equals(action)){
            require("PREINSCRIT".equals(user.statut()));
            checkFile(user);
            String code=UUID.randomUUID().toString();
            user.activationHash=passwords.encode(code);
            user.activationExpiration=java.time.LocalDateTime.now().plusHours(24);
            return Map.of("code",code);
        }
        require("EN_ATTENTE".equals(user.statut()));
        if("refuser".equals(action)){
            require(reason!=null && !reason.isBlank() && reason.length()<=500);
            user.etat="REFUSE";
            user.motifRefus=reason.strip();
            invalidate(user);
        }else{
            require("valider".equals(action));
            checkFile(user);
            activate(user);
        }
        return Map.of("etat",user.statut());
    }

    private ResponseStatusException unauthorized(){return new ResponseStatusException(HttpStatus.UNAUTHORIZED);}
    public Utilisateur current(Jwt token){
        if(token==null || token.getSubject()==null || !token.getSubject().matches("[0-9]{1,18}")) throw unauthorized();
        var u=users.findById(Long.valueOf(token.getSubject())).orElseThrow(this::unauthorized);
        if(!u.autorise() || Boolean.TRUE.equals(u.temporaire) || !u.revision.toString().equals(token.getClaimAsString("rev"))) throw unauthorized();
        return u;
    }
    
    /** Delivery is restricted to the administrator after an identity check. */
    public String issueCode(Jwt token,Long id){
        catalog.lock();
        var admin=current(token);
        if(!"ADMIN".equals(admin.role) || admin.id.equals(id))
            throw new ResponseStatusException(HttpStatus.FORBIDDEN);
        var user=catalog.get(Utilisateur.class,id);
        if(!user.autorise() || "ADMIN".equals(user.role)) throw new ResponseStatusException(HttpStatus.FORBIDDEN);
        var code=UUID.randomUUID().toString();
        user.resetHash=passwords.encode(code);
        user.resetExpiration=java.time.LocalDateTime.now().plusMinutes(15);
        return code;
    }

    public void reset(String address,String code,String password){
        catalog.lock();
        var user=users.findByEmailIgnoreCase(address.strip().toLowerCase(Locale.ROOT));
        if(user==null || !user.autorise() || user.resetHash==null || user.resetExpiration==null
                || !user.resetExpiration.isAfter(java.time.LocalDateTime.now())
                || !passwords.matches(code,user.resetHash))
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST);
        user.hash=hash(password);
        user.temporaire=false;
        invalidate(user);
    }

    public void updateContact(Jwt token, String telephone, String adresse){
        catalog.lock();
        var user=current(token);
        String phone=telephone==null || telephone.isBlank()?null:telephone.strip();
        String addr=adresse==null || adresse.isBlank()?null:adresse.strip();
        if("ELEVE".equals(user.role)){
            var student=catalog.all(com.school.management.eleve.entity.Eleve.class).stream()
                .filter(e->user.id.equals(e.utilisateur)).findFirst()
                .orElseThrow(()->new ResponseStatusException(HttpStatus.NOT_FOUND));
            student.telephone=phone;
            student.adresse=addr;
        }else if("ENSEIGNANT".equals(user.role)){
            var teacher=catalog.all(com.school.management.enseignant.entity.Enseignant.class).stream()
                .filter(e->user.id.equals(e.utilisateur)).findFirst()
                .orElseThrow(()->new ResponseStatusException(HttpStatus.NOT_FOUND));
            teacher.telephone=phone;
        }else{
            throw new ResponseStatusException(HttpStatus.FORBIDDEN);
        }
    }

    private void invalidate(Utilisateur user){
        user.resetHash=null;
        user.resetExpiration=null;
        user.revision++;
    }

    public void change(Jwt token,Change c){
        catalog.lock();
        var u=current(token);
        if(c.previous()==null || !passwords.matches(c.previous(),u.hash)) throw new ResponseStatusException(HttpStatus.BAD_REQUEST);
        if(c.previous().equals(c.password())) throw new ResponseStatusException(HttpStatus.BAD_REQUEST);
        u.hash=hash(c.password()); invalidate(u);
    }
    public void logout(Jwt token){
        catalog.lock();
        invalidate(current(token));
    }
}
