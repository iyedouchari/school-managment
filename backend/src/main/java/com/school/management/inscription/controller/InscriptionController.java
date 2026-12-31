package com.school.management.inscription.controller;

import com.school.management.auth.service.AuthService;
import com.school.management.common.controller.AcademicAdminController;
import com.school.management.inscription.dto.InscriptionDto;
import com.school.management.inscription.entity.Inscription;
import com.school.management.inscription.service.InscriptionService;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/v1/inscriptions")
public class InscriptionController extends AcademicAdminController<Inscription,InscriptionDto> {
    public InscriptionController(AuthService accounts,InscriptionService service){
        super(accounts,service);
    }
}
