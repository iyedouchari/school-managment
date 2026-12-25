package com.edugestion.schooljee.controller;

import com.edugestion.schooljee.dto.academic.ClassDto;
import com.edugestion.schooljee.dto.academic.ClassRequest;
import com.edugestion.schooljee.service.AcademicManagementService;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;
import java.util.List;

@RestController
@RequestMapping("/api/admin/classes")
@PreAuthorize("hasRole('ADMIN')")
public class ClassController {

    private final AcademicManagementService academicService;

    public ClassController(AcademicManagementService academicService) {
        this.academicService = academicService;
    }

    @GetMapping
    public List<ClassDto> list() {
        return academicService.listClasses();
    }

    @PostMapping
    public ResponseEntity<ClassDto> create(@Valid @RequestBody ClassRequest request) {
        return ResponseEntity.status(HttpStatus.CREATED).body(academicService.createClass(request));
    }

    @PutMapping("/{id}")
    public ClassDto update(@PathVariable Long id, @Valid @RequestBody ClassRequest request) {
        return academicService.updateClass(id, request);
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> delete(@PathVariable Long id) {
        academicService.deleteClass(id);
        return ResponseEntity.noContent().build();
    }
}
