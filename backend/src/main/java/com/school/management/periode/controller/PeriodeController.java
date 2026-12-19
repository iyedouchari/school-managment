package com.school.management.periode.controller;

import com.school.management.auth.service.AuthService;
import com.school.management.common.controller.CrudController;
import com.school.management.periode.dto.PeriodeDto;
import com.school.management.periode.entity.Periode;
import com.school.management.periode.service.PeriodeService;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/v1/periodes")
public class PeriodeController extends CrudController<Periode,PeriodeDto> {
    public PeriodeController(AuthService accounts,PeriodeService service){
        super(accounts,service);
    }
}
