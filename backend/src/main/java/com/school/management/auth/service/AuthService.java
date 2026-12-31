package com.school.management.auth.service;

import com.school.management.auth.dto.Change;
import com.school.management.auth.dto.Credentials;
import com.school.management.security.JwtService;
import com.school.management.utilisateur.entity.Utilisateur;
import com.school.management.utilisateur.repository.UtilisateurRepository;
import java.util.*;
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
        Utilisateur u=new Utilisateur();
        u.email=c.email().strip().toLowerCase(Locale.ROOT);
        u.hash=hash(c.password()); u.role=role; u.actif=active; u.revision=0;
        return users.save(u);
    }
    public Utilisateur requestAccount(Credentials c,String first,String last,String role){
        if(!Set.of("ELEVE","ENSEIGNANT").contains(role)) throw new ResponseStatusException(HttpStatus.BAD_REQUEST);
        var user=create(c,role,false);
        user.prenom=first.strip();
        user.nom=last.strip();
        return user;
    }

    public void register(Credentials c){
        create(c,"ELEVE",false);
    }
    public Map<String,Object> login(Credentials c){
        return login(c,false);
    }

    public Map<String,Object> login(Credentials c,boolean reportPending){
        var u=users.findByEmail(c.email().strip().toLowerCase(Locale.ROOT));
        if(u==null || !passwords.matches(c.password(),u.hash)) throw unauthorized();
        if(!u.actif){
            if(reportPending) throw new ResponseStatusException(HttpStatus.FORBIDDEN);
            throw unauthorized();
        }
        return Map.of("user",u,"token",jwt.issue(u));
    }
    private ResponseStatusException unauthorized(){return new ResponseStatusException(HttpStatus.UNAUTHORIZED);}
    public Utilisateur current(Jwt token){
        if(token==null || token.getSubject()==null || !token.getSubject().matches("[0-9]{1,18}")) throw unauthorized();
        var u=users.findById(Long.valueOf(token.getSubject())).orElseThrow(this::unauthorized);
        if(!u.actif || !u.revision.toString().equals(token.getClaimAsString("rev"))) throw unauthorized();
        return u;
    }
    
    /** Delivery is restricted to the administrator after an identity check. */
    public String issueCode(Jwt token,Long id){
        catalog.lock();
        var admin=current(token);
        if(!"ADMIN".equals(admin.role) || admin.id.equals(id))
            throw new ResponseStatusException(HttpStatus.FORBIDDEN);
        var user=catalog.get(Utilisateur.class,id);
        if(!user.actif || "ADMIN".equals(user.role)) throw new ResponseStatusException(HttpStatus.FORBIDDEN);
        var code=UUID.randomUUID().toString();
        user.resetHash=passwords.encode(code);
        user.resetExpiration=java.time.LocalDateTime.now().plusMinutes(15);
        return code;
    }

    public void reset(String address,String code,String password){
        catalog.lock();
        var user=users.findByEmail(address.strip().toLowerCase(Locale.ROOT));
        if(user==null || !user.actif || user.resetHash==null || user.resetExpiration==null
                || !user.resetExpiration.isAfter(java.time.LocalDateTime.now())
                || !passwords.matches(code,user.resetHash))
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST);
        user.hash=hash(password);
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
