package com.school.management.enseignant.controller;

import com.school.management.auth.service.AuthService;
import com.school.management.common.controller.AcademicAdminController;
import com.school.management.enseignant.dto.EnseignantDto;
import com.school.management.enseignant.entity.Enseignant;
import com.school.management.enseignant.service.EnseignantService;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/v1/enseignants")
public class EnseignantController extends AcademicAdminController<Enseignant,EnseignantDto> {
    public EnseignantController(AuthService accounts,EnseignantService service){
        super(accounts,service);
    }
}
