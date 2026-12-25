package com.edugestion.schooljee.controller;

import com.edugestion.schooljee.dto.academic.SubjectDto;
import com.edugestion.schooljee.dto.academic.SubjectRequest;
import com.edugestion.schooljee.service.AcademicManagementService;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;
import java.util.List;

@RestController
@RequestMapping("/api/admin/subjects")
@PreAuthorize("hasRole('ADMIN')")
public class SubjectController {

    private final AcademicManagementService academicService;

    public SubjectController(AcademicManagementService academicService) {
        this.academicService = academicService;
    }

    @GetMapping
    public List<SubjectDto> list() {
        return academicService.listSubjects();
    }

    @PostMapping
    public ResponseEntity<SubjectDto> create(@Valid @RequestBody SubjectRequest request) {
        return ResponseEntity.status(HttpStatus.CREATED).body(academicService.createSubject(request));
    }

    @PutMapping("/{id}")
    public SubjectDto update(@PathVariable Long id, @Valid @RequestBody SubjectRequest request) {
        return academicService.updateSubject(id, request);
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> delete(@PathVariable Long id) {
        academicService.deleteSubject(id);
        return ResponseEntity.noContent().build();
    }
}
