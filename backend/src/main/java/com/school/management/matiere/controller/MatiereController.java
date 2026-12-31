package com.school.management.matiere.controller;

import com.school.management.auth.service.AuthService;
import com.school.management.common.controller.AcademicAdminController;
import com.school.management.matiere.dto.MatiereDto;
import com.school.management.matiere.entity.Matiere;
import com.school.management.matiere.service.MatiereService;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/v1/matieres")
public class MatiereController extends AcademicAdminController<Matiere,MatiereDto> {
    public MatiereController(AuthService accounts,MatiereService service){
        super(accounts,service);
    }
}
