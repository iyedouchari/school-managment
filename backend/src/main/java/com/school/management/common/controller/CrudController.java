package com.school.management.common.controller;

import com.school.management.auth.service.AuthService;
import com.school.management.common.entity.Row;
import com.school.management.common.service.CrudService;
import jakarta.validation.Valid;
import java.util.*;
import org.springframework.http.HttpStatus;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.security.oauth2.jwt.Jwt;
import org.springframework.web.bind.annotation.*;

public abstract class CrudController<E extends Row,D> {
    protected final AuthService accounts;
    private final CrudService<E,D> service;

    protected CrudController(AuthService accounts,CrudService<E,D> service){
        this.accounts=accounts;
        this.service=service;
    }
    @GetMapping
    public List<D> list(@AuthenticationPrincipal Jwt jwt,@RequestParam(defaultValue="") String q,
        @RequestParam(defaultValue="0") int page,@RequestParam(defaultValue="500") int size){
        return service.list(accounts.current(jwt),q,page,size);
    }
    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    public D create(@AuthenticationPrincipal Jwt jwt,@Valid @RequestBody D input){
        return service.save(accounts.current(jwt),null,input);
    }
    @PutMapping("/{id}")
    public D update(@AuthenticationPrincipal Jwt jwt,@PathVariable Long id,@Valid @RequestBody D input){
        return service.save(accounts.current(jwt),id,input);
    }
}
