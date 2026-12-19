package com.school.management.ressource.controller;

import com.school.management.auth.service.AuthService;
import com.school.management.common.controller.CrudController;
import com.school.management.ressource.dto.RessourceDto;
import com.school.management.ressource.entity.Ressource;
import com.school.management.ressource.service.RessourceService;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.security.oauth2.jwt.Jwt;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/v1/ressources")
public class RessourceController extends CrudController<Ressource,RessourceDto> {
    private final RessourceService service;
    public RessourceController(AuthService accounts,RessourceService service){
        super(accounts,service);
        this.service=service;
    }
    @GetMapping("/{id}/fichier")
    public org.springframework.http.ResponseEntity<byte[]> download(@AuthenticationPrincipal Jwt jwt,@PathVariable Long id){
        return org.springframework.http.ResponseEntity.ok().contentType(org.springframework.http.MediaType.APPLICATION_PDF)
            .header("Content-Disposition","attachment; filename=document.pdf")
            .body(service.download(accounts.current(jwt),id));
    }
    @DeleteMapping("/{id}")
    public void delete(@AuthenticationPrincipal Jwt jwt,@PathVariable Long id){
        service.delete(accounts.current(jwt),id);
    }
}
