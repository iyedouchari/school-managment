package com.school.management.absence.controller;

import com.school.management.absence.dto.AbsenceEntry;
import com.school.management.absence.service.AbsenceService;
import com.school.management.auth.service.AuthService;
import jakarta.validation.Valid;
import jakarta.validation.constraints.*;
import java.util.*;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.security.oauth2.jwt.Jwt;
import org.springframework.web.bind.annotation.*;

@RestController
public class AbsenceBatchController {
    private final AuthService accounts;
    private final AbsenceService service;
    public AbsenceBatchController(AuthService accounts,AbsenceService service){
        this.accounts=accounts;
        this.service=service;
    }
    @PutMapping("/api/v1/seances/{id}/absences")
    public void batch(@AuthenticationPrincipal Jwt jwt,@PathVariable Long id,@Valid @RequestBody @NotEmpty List<@NotNull @Valid AbsenceEntry> rows){
        service.batch(accounts.current(jwt),id,rows);
    }
}
