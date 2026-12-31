package com.school.management.classe.controller;

import com.school.management.auth.service.AuthService;
import com.school.management.classe.dto.ClasseDto;
import com.school.management.classe.entity.Classe;
import com.school.management.classe.service.ClasseService;
import com.school.management.common.controller.AcademicAdminController;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/v1/classes")
public class ClasseController extends AcademicAdminController<Classe,ClasseDto> {
    public ClasseController(AuthService accounts,ClasseService service){
        super(accounts,service);
    }
}
