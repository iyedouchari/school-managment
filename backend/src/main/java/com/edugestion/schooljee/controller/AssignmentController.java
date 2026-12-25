package com.edugestion.schooljee.controller;

import com.edugestion.schooljee.dto.operations.AssignmentDto;
import com.edugestion.schooljee.dto.operations.AssignmentRequest;
import com.edugestion.schooljee.service.EnrollmentAssignmentService;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;
import java.util.List;

@RestController
@RequestMapping("/api/admin/assignments")
@PreAuthorize("hasRole('ADMIN')")
public class AssignmentController {

    private final EnrollmentAssignmentService service;

    public AssignmentController(EnrollmentAssignmentService service) {
        this.service = service;
    }

    @GetMapping
    public List<AssignmentDto> list(@RequestParam(required = false) Long classId) {
        return service.listAssignments(classId);
    }

    @PostMapping
    public ResponseEntity<AssignmentDto> create(@RequestBody AssignmentRequest request) {
        return ResponseEntity.status(HttpStatus.CREATED).body(service.createAssignment(request));
    }

    @PutMapping("/{id}")
    public AssignmentDto update(@PathVariable Long id, @RequestBody AssignmentRequest request) {
        return service.updateAssignment(id, request);
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> delete(@PathVariable Long id) {
        service.deleteAssignment(id);
        return ResponseEntity.noContent().build();
    }
}
