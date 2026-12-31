package com.school.management.salle.controller;

import com.school.management.auth.service.AuthService;
import com.school.management.common.controller.AcademicAdminController;
import com.school.management.salle.dto.SalleDto;
import com.school.management.salle.entity.Salle;
import com.school.management.salle.service.SalleService;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/v1/salles")
public class SalleController extends AcademicAdminController<Salle,SalleDto> {
    public SalleController(AuthService accounts,SalleService service){
        super(accounts,service);
    }
}
