package com.edugestion.schooljee.controller;

import com.edugestion.schooljee.dto.academic.SchoolYearDto;
import com.edugestion.schooljee.dto.academic.SchoolYearRequest;
import com.edugestion.schooljee.service.AcademicManagementService;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;
import java.util.List;

@RestController
@RequestMapping("/api/admin/school-years")
@PreAuthorize("hasRole('ADMIN')")
public class SchoolYearController {

    private final AcademicManagementService academicService;

    public SchoolYearController(AcademicManagementService academicService) {
        this.academicService = academicService;
    }

    @GetMapping
    public List<SchoolYearDto> list() {
        return academicService.listSchoolYears();
    }

    @PostMapping
    public ResponseEntity<SchoolYearDto> create(@Valid @RequestBody SchoolYearRequest request) {
        return ResponseEntity.status(HttpStatus.CREATED).body(academicService.createSchoolYear(request));
    }

    @PatchMapping("/{id}/activate")
    public SchoolYearDto activate(@PathVariable Long id) {
        return academicService.activateSchoolYear(id);
    }
}
