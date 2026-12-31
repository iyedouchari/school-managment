package com.school.management.absence.controller;

import com.school.management.absence.dto.AbsenceDto;
import com.school.management.absence.entity.Absence;
import com.school.management.absence.service.AbsenceService;
import com.school.management.auth.service.AuthService;
import com.school.management.common.controller.CrudController;
import jakarta.validation.Valid;
import jakarta.validation.constraints.*;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.security.oauth2.jwt.Jwt;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/v1/absences")
public class AbsenceController extends CrudController<Absence,AbsenceDto> {
    private final AbsenceService absences;
    public AbsenceController(AuthService accounts,AbsenceService service){
        super(accounts,service);
        this.absences=service;
    }

    public record Justification(@NotBlank @Size(max=1000) String justification){}

    @PutMapping("/{id}/justifier")
    public AbsenceDto justify(@AuthenticationPrincipal Jwt jwt,@PathVariable Long id,@Valid @RequestBody Justification body){
        return absences.justify(accounts.current(jwt),id,body.justification());
    }
}
