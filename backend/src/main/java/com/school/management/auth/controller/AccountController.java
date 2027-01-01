package com.school.management.auth.controller;

import com.school.management.auth.dto.Credentials;
import com.school.management.auth.dto.Change;
import com.school.management.auth.service.AuthService;
import com.school.management.utilisateur.entity.Utilisateur;
import jakarta.validation.Valid;
import jakarta.validation.constraints.*;
import java.util.*;
import org.springframework.http.HttpStatus;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.security.oauth2.jwt.Jwt;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/auth")
public class AccountController {
    private final AuthService accounts;
    public AccountController(AuthService accounts){this.accounts=accounts;}

    public record Registration(@NotBlank @Size(max=100) String firstName,
        @NotBlank @Size(max=100) String lastName, @NotBlank @Email String email,
        @Pattern(regexp="ELEVE|ENSEIGNANT") String role,@NotBlank @Size(min=10,max=72) String password, @Size(max=64) String activationCode){}
    public record Password(@NotBlank String currentPassword,@NotBlank @Size(min=10,max=72) String newPassword){}

    public record Recovery(@NotBlank @Email String email,@NotBlank @Size(max=64) String code,
                           @NotBlank @Size(min=10,max=72) String newPassword){}

    @PostMapping("/forgot-password")
    public Map<String,String> forgot(){
        return Map.of("message","Contactez le service scolaire pour obtenir un code personnel de 15 minutes.");
    }

    @PostMapping("/reset-password")
    public Map<String,String> reset(@RequestBody @Valid Recovery request){
        accounts.reset(request.email(),request.code(),request.newPassword());
        return Map.of("message","Mot de passe mis a jour.");
    }

    @PostMapping("/register")
    @ResponseStatus(HttpStatus.CREATED)
    public Map<String,Object> register(@RequestBody @Valid Registration request){
        return profile(accounts.requestAccount(new Credentials(request.email(),request.password()),
            request.firstName(),request.lastName(),request.role()==null?"ELEVE":request.role(),request.activationCode()));
    }

    public record Login(@NotBlank @Email String email,@NotBlank @Size(min=10,max=72) String password,
                        @Size(min=10,max=72) String newPassword){}

    @PostMapping("/login")
    public Map<String,Object> login(@RequestBody @Valid Login input){
        var response=accounts.login(new Credentials(input.email(),input.password()),input.newPassword());
        if(response.containsKey("changeRequired")) return response;
        return Map.of("token",response.get("token"),"user",profile((Utilisateur)response.get("user")));
    }

    @GetMapping("/me")
    public Map<String,Object> me(@AuthenticationPrincipal Jwt jwt){return profile(accounts.current(jwt));}

    @PostMapping("/change-password")
    public void change(@AuthenticationPrincipal Jwt jwt,@RequestBody @Valid Password input){
        accounts.change(jwt,new Change(input.currentPassword(),input.newPassword()));
    }

    @PostMapping("/logout")
    public void logout(@AuthenticationPrincipal Jwt jwt){accounts.logout(jwt);}

    public static Map<String,Object> profile(Utilisateur u){
        Map<String,Object> data=new LinkedHashMap<>();
        data.put("id",u.id);
        data.put("email",u.email);
        data.put("firstName",u.prenom);
        data.put("lastName",u.nom);
        data.put("prenom",u.prenom);
        data.put("nom",u.nom);
        data.put("fullName",((u.prenom==null?"":u.prenom)+" "+(u.nom==null?"":u.nom)).strip());
        data.put("role",u.role);
        data.put("roleLabel",u.role);
        data.put("status",u.autorise()?"ACTIVE":("EN_ATTENTE".equals(u.statut())?"PENDING":u.statut()));
        return data;
    }
}
