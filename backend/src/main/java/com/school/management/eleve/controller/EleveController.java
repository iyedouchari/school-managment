package com.school.management.eleve.controller;

import com.school.management.auth.service.AuthService;
import com.school.management.common.controller.AcademicAdminController;
import com.school.management.eleve.dto.EleveDto;
import com.school.management.eleve.entity.Eleve;
import com.school.management.eleve.service.EleveService;
import org.springframework.web.bind.annotation.*;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.security.oauth2.jwt.Jwt;
import java.util.List;

@RestController
@RequestMapping("/api/v1/eleves")
public class EleveController extends AcademicAdminController<Eleve,EleveDto> {
    private final EleveService profiles;

    public EleveController(AuthService accounts,EleveService service){
        super(accounts,service);
        this.profiles=service;
    }

    @GetMapping("/archives")
    public List<EleveDto> archives(@AuthenticationPrincipal Jwt jwt,
            @RequestParam(defaultValue="0") int page,@RequestParam(defaultValue="500") int size){
        return profiles.archivedProfiles(accounts.current(jwt),page,size);
    }
}
