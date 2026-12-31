package com.school.management.common.controller;

import com.school.management.auth.service.AuthService;
import com.school.management.common.entity.Row;
import com.school.management.common.service.CrudService;
import org.springframework.http.HttpStatus;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.security.oauth2.jwt.Jwt;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.ResponseStatus;

/** Seuls les referentiels administratifs autorises exposent cette suppression. */
public abstract class AcademicAdminController<E extends Row,D> extends CrudController<E,D> {
    private final CrudService<E,D> records;

    protected AcademicAdminController(AuthService accounts, CrudService<E,D> records){
        super(accounts,records);
        this.records=records;
    }

    @DeleteMapping("/{id}")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void delete(@AuthenticationPrincipal Jwt token,@PathVariable Long id){
        records.removeAsAdmin(accounts.current(token),id);
    }
}
