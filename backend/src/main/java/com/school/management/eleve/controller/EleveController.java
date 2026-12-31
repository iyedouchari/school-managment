package com.school.management.eleve.controller;

import com.school.management.auth.service.AuthService;
import com.school.management.common.controller.AcademicAdminController;
import com.school.management.eleve.dto.EleveDto;
import com.school.management.eleve.entity.Eleve;
import com.school.management.eleve.service.EleveService;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/v1/eleves")
public class EleveController extends AcademicAdminController<Eleve,EleveDto> {
    public EleveController(AuthService accounts,EleveService service){
        super(accounts,service);
    }
}
