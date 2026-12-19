package com.school.management.affectation.controller;

import com.school.management.affectation.dto.AffectationDto;
import com.school.management.affectation.entity.Affectation;
import com.school.management.affectation.service.AffectationService;
import com.school.management.auth.service.AuthService;
import com.school.management.common.controller.CrudController;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/v1/affectations")
public class AffectationController extends CrudController<Affectation,AffectationDto> {
    public AffectationController(AuthService accounts,AffectationService service){
        super(accounts,service);
    }
}
