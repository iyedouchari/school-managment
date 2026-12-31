package com.school.management.ressource.controller;

import com.school.management.auth.service.AuthService;
import com.school.management.common.controller.CrudController;
import com.school.management.ressource.dto.RessourceDto;
import com.school.management.ressource.entity.Ressource;
import com.school.management.ressource.service.RessourceService;
import jakarta.validation.Valid;
import jakarta.validation.constraints.*;
import java.time.LocalDate;
import java.util.*;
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

    public record BatchRessource(
        @NotEmpty List<@NotNull Long> affectations,
        @NotBlank @Size(max=200) String titre,
        @NotBlank @Size(max=30) String type,
        @Size(max=20) String modeDevoir,
        @Size(max=1000) String consignes,
        LocalDate echeance,
        @Size(max=6666668) String fichier,
        @Size(max=1000) String fichierUrl
    ){}

    @PostMapping("/lot")
    public List<RessourceDto> publishBatch(@AuthenticationPrincipal Jwt jwt,@Valid @RequestBody BatchRessource body){
        var tpl=new RessourceDto(null,body.affectations().get(0),body.titre(),body.type(),body.modeDevoir(),
            body.consignes(),body.echeance(),body.fichier(),null,body.fichierUrl(),null);
        return service.publishBatch(accounts.current(jwt),body.affectations(),tpl);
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
