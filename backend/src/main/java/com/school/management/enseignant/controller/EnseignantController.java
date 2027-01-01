package com.school.management.enseignant.controller;

import com.school.management.auth.service.AuthService;
import com.school.management.common.controller.AcademicAdminController;
import com.school.management.enseignant.dto.EnseignantDto;
import com.school.management.enseignant.entity.Enseignant;
import com.school.management.enseignant.service.EnseignantService;
import org.springframework.web.bind.annotation.*;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.security.oauth2.jwt.Jwt;
import java.util.List;

@RestController
@RequestMapping("/api/v1/enseignants")
public class EnseignantController extends AcademicAdminController<Enseignant,EnseignantDto> {
    private final EnseignantService profiles;

    public EnseignantController(AuthService accounts,EnseignantService service){
        super(accounts,service);
        this.profiles=service;
    }

    @GetMapping("/archives")
    public List<EnseignantDto> archives(@AuthenticationPrincipal Jwt jwt,
            @RequestParam(defaultValue="0") int page,@RequestParam(defaultValue="500") int size){
        return profiles.archivedProfiles(accounts.current(jwt),page,size);
    }
}
