package com.school.management.emploidutemps.controller;

import com.school.management.auth.service.AuthService;
import com.school.management.common.controller.CrudController;
import com.school.management.emploidutemps.dto.SeanceDto;
import com.school.management.emploidutemps.entity.Seance;
import com.school.management.emploidutemps.service.SeanceService;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/v1/seances")
public class SeanceController extends CrudController<Seance,SeanceDto> {
    public SeanceController(AuthService accounts,SeanceService service){
        super(accounts,service);
    }
}
