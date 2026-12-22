package com.school.management.evaluation.controller;

import com.school.management.auth.service.AuthService;
import com.school.management.common.controller.CrudController;
import com.school.management.evaluation.dto.EvaluationDto;
import com.school.management.evaluation.entity.Evaluation;
import com.school.management.evaluation.service.EvaluationService;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.security.oauth2.jwt.Jwt;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/v1/evaluations")
public class EvaluationController extends CrudController<Evaluation,EvaluationDto> {
    private final EvaluationService service;
    public EvaluationController(AuthService accounts,EvaluationService service){
        super(accounts,service);
        this.service=service;
    }
    @GetMapping("/{id}")
    public EvaluationDto get(@AuthenticationPrincipal Jwt jwt,@PathVariable Long id){
        return service.get(accounts.current(jwt),id);
    }
    @DeleteMapping("/{id}")
    public void delete(@AuthenticationPrincipal Jwt jwt,@PathVariable Long id){
        service.delete(accounts.current(jwt),id);
    }
}
