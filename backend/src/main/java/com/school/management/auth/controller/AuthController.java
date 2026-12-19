package com.school.management.auth.controller;

import com.school.management.auth.dto.Change;
import com.school.management.auth.dto.Credentials;
import com.school.management.auth.service.AuthService;
import com.school.management.utilisateur.entity.Utilisateur;
import jakarta.validation.Valid;
import java.util.*;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.security.oauth2.jwt.Jwt;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/v1/auth")
public class AuthController {
    private final AuthService service;
    public AuthController(AuthService service){this.service=service;}
    @PostMapping("/inscription") public void register(@Valid @RequestBody Credentials c){
        service.register(c);
    }
    @PostMapping("/login") public Map<String,Object> login(@Valid @RequestBody Credentials c){
        return service.login(c);
    }
    @GetMapping("/me") public Utilisateur current(@AuthenticationPrincipal Jwt token){
        return service.current(token);
    }
    @PostMapping("/password") public void change(@AuthenticationPrincipal Jwt token,@RequestBody Change c){
        service.change(token,c);
    }
    @PostMapping("/logout") public void logout(@AuthenticationPrincipal Jwt token){
        service.logout(token);
    }
}
