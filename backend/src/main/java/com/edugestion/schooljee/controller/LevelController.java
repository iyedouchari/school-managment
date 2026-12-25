package com.edugestion.schooljee.controller;

import com.edugestion.schooljee.dto.academic.LevelDto;
import com.edugestion.schooljee.dto.academic.LevelRequest;
import com.edugestion.schooljee.service.AcademicManagementService;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;
import java.util.List;

@RestController
@RequestMapping("/api/admin/levels")
@PreAuthorize("hasRole('ADMIN')")
public class LevelController {

    private final AcademicManagementService academicService;

    public LevelController(AcademicManagementService academicService) {
        this.academicService = academicService;
    }

    @GetMapping
    public List<LevelDto> list() {
        return academicService.listLevels();
    }

    @PostMapping
    public ResponseEntity<LevelDto> create(@Valid @RequestBody LevelRequest request) {
        return ResponseEntity.status(HttpStatus.CREATED).body(academicService.createLevel(request));
    }

    @PutMapping("/{id}")
    public LevelDto update(@PathVariable Long id, @Valid @RequestBody LevelRequest request) {
        return academicService.updateLevel(id, request);
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> delete(@PathVariable Long id) {
        academicService.deleteLevel(id);
        return ResponseEntity.noContent().build();
    }
}
