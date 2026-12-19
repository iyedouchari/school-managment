package com.school.management.anneescolaire.controller;

import com.school.management.anneescolaire.dto.AnneeDto;
import com.school.management.anneescolaire.entity.Annee;
import com.school.management.anneescolaire.service.AnneeService;
import com.school.management.auth.service.AuthService;
import com.school.management.common.controller.CrudController;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/v1/annees-scolaires")
public class AnneeController extends CrudController<Annee,AnneeDto> {
    public AnneeController(AuthService accounts,AnneeService service){
        super(accounts,service);
    }
}
