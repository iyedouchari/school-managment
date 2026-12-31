package com.school.management.auth.controller;

import com.school.management.auth.dto.Change;
import com.school.management.auth.dto.Credentials;
import com.school.management.auth.service.AuthService;
import com.school.management.utilisateur.entity.Utilisateur;
import jakarta.validation.Valid;
import java.util.*;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.security.oauth2.jwt.Jwt;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/v1/auth")
public class AuthController {
    private final AuthService service;
    public AuthController(AuthService service){this.service=service;}
    public record Decision(String motif){}
    @PostMapping("/demandes/{id}/{action}")
    public org.springframework.http.ResponseEntity<Map<String,String>> decide(@AuthenticationPrincipal Jwt jwt,
            @PathVariable Long id,@PathVariable String action,@RequestBody Decision body){
        return org.springframework.http.ResponseEntity.ok().cacheControl(org.springframework.http.CacheControl.noStore())
            .body(service.decide(jwt,id,action,body.motif()));
    }
    @PostMapping("/recovery/{id}")
    public org.springframework.http.ResponseEntity<Map<String,String>> issue(@AuthenticationPrincipal Jwt jwt,@PathVariable Long id){
        return org.springframework.http.ResponseEntity.ok().cacheControl(org.springframework.http.CacheControl.noStore())
            .body(Map.of("code",service.issueCode(jwt,id)));
    }

    @PostMapping("/reset-password")
    public void reset(@RequestBody @Valid AccountController.Recovery input){
        service.reset(input.email(),input.code(),input.newPassword());
    }

    @PostMapping("/register")
    @ResponseStatus(org.springframework.http.HttpStatus.CREATED)
    public Map<String,Object> signup(@Valid @RequestBody AccountController.Registration request){
        return AccountController.profile(service.requestAccount(new Credentials(request.email(),request.password()),
            request.firstName(),request.lastName(),request.role()==null?"ELEVE":request.role(),request.activationCode()));
    }

    @PostMapping("/inscription") public void register(@Valid @RequestBody Credentials c){
        service.register(c);
    }
    @PostMapping("/login") public Map<String,Object> login(@Valid @RequestBody Credentials c){
        return service.login(c);
    }
    @GetMapping("/me") public Utilisateur current(@AuthenticationPrincipal Jwt token){
        return service.current(token);
    }
    @PostMapping("/password") public void change(@AuthenticationPrincipal Jwt token,@RequestBody Change c){
        service.change(token,c);
    }
    @PostMapping("/logout") public void logout(@AuthenticationPrincipal Jwt token){
        service.logout(token);
    }
    public record Contact(@jakarta.validation.constraints.Size(max=30) String telephone,
                          @jakarta.validation.constraints.Size(max=500) String adresse){}
    @PutMapping("/profile") public void updateProfile(@AuthenticationPrincipal Jwt token,@Valid @RequestBody Contact input){
        service.updateContact(token,input.telephone(),input.adresse());
    }
}
