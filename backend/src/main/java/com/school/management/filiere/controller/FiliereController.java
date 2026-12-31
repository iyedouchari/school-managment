package com.school.management.filiere.controller;

import com.school.management.auth.service.AuthService;
import com.school.management.common.controller.AcademicAdminController;
import com.school.management.filiere.dto.FiliereDto;
import com.school.management.filiere.entity.Filiere;
import com.school.management.filiere.service.FiliereService;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/v1/filieres")
public class FiliereController extends AcademicAdminController<Filiere,FiliereDto> {
    public FiliereController(AuthService accounts,FiliereService service){
        super(accounts,service);
    }
}
