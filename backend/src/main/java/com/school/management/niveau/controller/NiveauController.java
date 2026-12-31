package com.school.management.niveau.controller;

import com.school.management.auth.service.AuthService;
import com.school.management.common.controller.AcademicAdminController;
import com.school.management.niveau.dto.NiveauDto;
import com.school.management.niveau.entity.Niveau;
import com.school.management.niveau.service.NiveauService;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/v1/niveaux")
public class NiveauController extends AcademicAdminController<Niveau,NiveauDto> {
    public NiveauController(AuthService accounts,NiveauService service){
        super(accounts,service);
    }
}
