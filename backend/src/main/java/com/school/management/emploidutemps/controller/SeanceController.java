package com.school.management.emploidutemps.controller;

import com.school.management.auth.service.AuthService;
import com.school.management.common.controller.AcademicAdminController;
import com.school.management.emploidutemps.dto.SeanceDto;
import com.school.management.emploidutemps.entity.Seance;
import com.school.management.emploidutemps.service.SeanceService;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.security.oauth2.jwt.Jwt;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/v1/seances")
public class SeanceController extends AcademicAdminController<Seance,SeanceDto> {
    private final SeanceService seances;
    public SeanceController(AuthService accounts,SeanceService service){
        super(accounts,service);
        this.seances=service;
    }

    @PostMapping("/appel")
    public SeanceDto findOrCreateForAppel(@AuthenticationPrincipal Jwt jwt,@RequestBody SeanceDto input){
        return seances.findOrCreateForAppel(accounts.current(jwt),input);
    }
}
