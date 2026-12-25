package com.edugestion.schooljee.controller;

import com.edugestion.schooljee.dto.academic.PeriodDto;
import com.edugestion.schooljee.dto.academic.PeriodRequest;
import com.edugestion.schooljee.service.AcademicManagementService;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;
import java.util.List;

@RestController
@RequestMapping("/api/admin/periods")
@PreAuthorize("hasRole('ADMIN')")
public class PeriodController {

    private final AcademicManagementService academicService;

    public PeriodController(AcademicManagementService academicService) {
        this.academicService = academicService;
    }

    @GetMapping
    public List<PeriodDto> list(@RequestParam(required = false) Long schoolYearId) {
        return academicService.listPeriods(schoolYearId);
    }

    @PostMapping
    public ResponseEntity<PeriodDto> create(@Valid @RequestBody PeriodRequest request) {
        return ResponseEntity.status(HttpStatus.CREATED).body(academicService.createPeriod(request));
    }
}
