package com.edugestion.schooljee.controller;

import com.edugestion.schooljee.dto.operations.EnrollmentDto;
import com.edugestion.schooljee.dto.operations.EnrollmentRequest;
import com.edugestion.schooljee.service.EnrollmentAssignmentService;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;
import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/admin/enrollments")
@PreAuthorize("hasRole('ADMIN')")
public class EnrollmentController {

    private final EnrollmentAssignmentService service;

    public EnrollmentController(EnrollmentAssignmentService service) {
        this.service = service;
    }

    @GetMapping
    public List<EnrollmentDto> list() {
        return service.listEnrollments();
    }

    @PostMapping
    public ResponseEntity<EnrollmentDto> create(@Valid @RequestBody EnrollmentRequest request) {
        return ResponseEntity.status(HttpStatus.CREATED).body(service.createEnrollment(request));
    }

    @PatchMapping("/{id}/status")
    public EnrollmentDto updateStatus(@PathVariable Long id, @RequestBody Map<String, String> body) {
        return service.updateEnrollmentStatus(id, body.getOrDefault("status", "ACTIVE"));
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> delete(@PathVariable Long id) {
        service.deleteEnrollment(id);
        return ResponseEntity.noContent().build();
    }
}
