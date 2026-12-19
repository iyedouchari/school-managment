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
import org.springframework.beans.factory.annotation.Value;
import org.springframework.boot.*;
import org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder;

@Service
@Transactional
public class AuthService implements ApplicationRunner {
    final UtilisateurRepository users;
    final BCryptPasswordEncoder passwords;
    final JwtService jwt;
    @Value("${school.email}") String email;
    @Value("${school.password}") String password;
    public AuthService(UtilisateurRepository users, BCryptPasswordEncoder passwords, JwtService jwt){
        this.users=users; this.passwords=passwords; this.jwt=jwt;
    }
    
    public void run(ApplicationArguments args){
        if(users.count()==0) create(new Credentials(email,password),"ADMIN",true);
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
    public void register(Credentials c){
        create(c,"ELEVE",false);
    }
    public Map<String,Object> login(Credentials c){
        var u=users.findByEmail(c.email().strip().toLowerCase(Locale.ROOT));
        if(u==null || !u.actif || !passwords.matches(c.password(),u.hash)) throw unauthorized();
        return Map.of("user",u,"token",jwt.issue(u));
    }
    private ResponseStatusException unauthorized(){return new ResponseStatusException(HttpStatus.UNAUTHORIZED);}
    public Utilisateur current(Jwt token){
        var u=users.findById(Long.valueOf(token.getSubject())).orElseThrow(this::unauthorized);
        if(!u.actif || !u.revision.toString().equals(token.getClaimAsString("rev"))) throw unauthorized();
        return u;
    }
    
    public void change(Jwt token,Change c){
        var u=current(token);
        if(!passwords.matches(c.previous(),u.hash)) throw new ResponseStatusException(HttpStatus.BAD_REQUEST);
        u.hash=hash(c.password()); u.revision++;
    }
    public void logout(Jwt token){
        current(token).revision++;
    }
}
