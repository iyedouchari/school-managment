package com.school.management.note.controller;

import com.school.management.auth.service.AuthService;
import com.school.management.note.dto.NoteEntry;
import com.school.management.note.service.NoteService;
import jakarta.validation.Valid;
import jakarta.validation.constraints.*;
import java.util.*;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.security.oauth2.jwt.Jwt;
import org.springframework.web.bind.annotation.*;

@RestController
public class NoteBatchController {
    private final AuthService accounts;
    private final NoteService service;
    public NoteBatchController(AuthService accounts,NoteService service){
        this.accounts=accounts;
        this.service=service;
    }
    @PutMapping("/api/v1/evaluations/{id}/notes")
    public void batch(@AuthenticationPrincipal Jwt jwt,@PathVariable Long id,@Valid @RequestBody @NotEmpty List<@NotNull @Valid NoteEntry> rows){
        service.batch(accounts.current(jwt),id,rows);
    }
}
