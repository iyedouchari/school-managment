package com.school.management.common.controller;

import com.school.management.common.service.AdministrationService;
import com.school.management.auth.service.AuthService;
import com.school.management.utilisateur.entity.Utilisateur;
import com.fasterxml.jackson.databind.JsonNode;
import org.springframework.http.HttpStatus;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.security.oauth2.jwt.Jwt;
import org.springframework.web.bind.annotation.*;
import java.util.*;

@RestController
@RequestMapping("/api/admin")
public class AdministrationController {
    private final AuthService accounts;
    private final AdministrationService service;

    public AdministrationController(AuthService accounts,AdministrationService service){
        this.accounts=accounts;
        this.service=service;
    }

    @GetMapping("/bootstrap")
    public Map<String,Object> bootstrap(@AuthenticationPrincipal Jwt token){
        return service.bootstrap(accounts.current(token));
    }

    @GetMapping("/{key}")
    public List<Map<String,Object>> list(@AuthenticationPrincipal Jwt token,@PathVariable String key,
        @RequestParam(required=false) Long schoolYearId,@RequestParam(required=false) Long classId){
        return service.list(accounts.current(token),key,schoolYearId,classId);
    }

    @PostMapping("/{key}")
    @ResponseStatus(HttpStatus.CREATED)
    public Map<String,Object> create(@AuthenticationPrincipal Jwt token,@PathVariable String key,@RequestBody JsonNode input){
        return service.save(accounts.current(token),key,null,input);
    }

    @PutMapping("/{key}/{id}")
    public Map<String,Object> modify(@AuthenticationPrincipal Jwt token,@PathVariable String key,
        @PathVariable Long id,@RequestBody JsonNode input){
        return service.save(accounts.current(token),key,id,input);
    }

    @DeleteMapping("/{key}/{id}")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void delete(@AuthenticationPrincipal Jwt token,@PathVariable String key,@PathVariable Long id){
        service.delete(accounts.current(token),key,id);
    }

    @PatchMapping("/school-years/{id}/activate")
    public Map<String,Object> activate(@AuthenticationPrincipal Jwt token,@PathVariable Long id){
        return service.activate(accounts.current(token),id);
    }

    @PatchMapping("/{key}/{id}/status")
    public Map<String,Object> status(@AuthenticationPrincipal Jwt token,@PathVariable String key,
        @PathVariable Long id,@RequestBody JsonNode input){
        return service.changeStatus(accounts.current(token),key,id,input);
    }

    @ExceptionHandler({java.time.DateTimeException.class,NumberFormatException.class})
    @ResponseStatus(HttpStatus.BAD_REQUEST)
    public void invalidDate(){}
}
