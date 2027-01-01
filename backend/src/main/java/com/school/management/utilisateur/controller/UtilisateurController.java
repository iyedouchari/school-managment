package com.school.management.utilisateur.controller;

import com.school.management.auth.service.AuthService;
import com.school.management.common.controller.AcademicAdminController;
import com.school.management.utilisateur.dto.UtilisateurDto;
import com.school.management.utilisateur.entity.Utilisateur;
import com.school.management.utilisateur.service.UtilisateurService;
import org.springframework.web.bind.annotation.*;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.security.oauth2.jwt.Jwt;
import org.springframework.http.*;
import com.school.management.utilisateur.service.CreationCompte;
import jakarta.validation.Valid;

@RestController
@RequestMapping("/api/v1/utilisateurs")
public class UtilisateurController extends AcademicAdminController<Utilisateur,UtilisateurDto> {
    private final UtilisateurService users;

    private final CreationCompte creation;

    public UtilisateurController(AuthService accounts,UtilisateurService service,CreationCompte creation){
        super(accounts,service);
        this.users=service;
        this.creation=creation;
    }

    @PostMapping("/creation")
    public ResponseEntity<CreationCompte.Resultat> createAccount(@AuthenticationPrincipal Jwt token,
            @RequestBody @Valid CreationCompte.Demande input){
        return ResponseEntity.status(HttpStatus.CREATED).cacheControl(CacheControl.noStore())
            .body(creation.creer(accounts.current(token),input));
    }

    @DeleteMapping("/{id}/dossier/{dossierId}")
    @ResponseStatus(org.springframework.http.HttpStatus.NO_CONTENT)
    public void deleteWithProfile(
            @org.springframework.security.core.annotation.AuthenticationPrincipal
            org.springframework.security.oauth2.jwt.Jwt token,
            @PathVariable Long id,@PathVariable Long dossierId){
        users.removeWithProfile(accounts.current(token),id,dossierId);
    }
}
