package com.school.management.absence.controller;

import com.school.management.absence.dto.AbsenceDto;
import com.school.management.absence.entity.Absence;
import com.school.management.absence.service.AbsenceService;
import com.school.management.auth.service.AuthService;
import com.school.management.common.controller.CrudController;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/v1/absences")
public class AbsenceController extends CrudController<Absence,AbsenceDto> {
    public AbsenceController(AuthService accounts,AbsenceService service){
        super(accounts,service);
    }
}
