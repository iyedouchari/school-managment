package com.school.management.bulletin.controller;

import com.school.management.auth.service.AuthService;
import com.school.management.bulletin.dto.BulletinDto;
import com.school.management.bulletin.entity.Bulletin;
import com.school.management.bulletin.service.BulletinService;
import com.school.management.common.controller.CrudController;
import jakarta.validation.Valid;
import jakarta.validation.constraints.*;
import java.util.*;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.security.oauth2.jwt.Jwt;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/v1/bulletins")
public class BulletinController extends CrudController<Bulletin,BulletinDto> {
    private final BulletinService service;
    public BulletinController(AuthService accounts,BulletinService service){
        super(accounts,service);
        this.service=service;
    }
    @GetMapping(value="/{id}/pdf",produces="application/pdf")
    public org.springframework.http.ResponseEntity<byte[]> download(@AuthenticationPrincipal Jwt token,@PathVariable Long id){
        return org.springframework.http.ResponseEntity.ok().cacheControl(org.springframework.http.CacheControl.noStore())
            .header("Content-Disposition","attachment; filename=bulletin-"+id+".pdf")
            .body(service.pdf(accounts.current(token),id));
    }

    @PostMapping("/lot")
    public void reports(@AuthenticationPrincipal Jwt jwt,@RequestBody @Valid @NotNull List<@NotNull @Valid BulletinDto> records){
        service.batch(accounts.current(jwt),records);
    }
}
