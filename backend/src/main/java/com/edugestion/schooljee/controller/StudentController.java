package com.edugestion.schooljee.controller;

import com.edugestion.schooljee.dto.user.StudentDto;
import com.edugestion.schooljee.dto.user.StudentRequest;
import com.edugestion.schooljee.service.UserManagementService;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;
import java.util.List;

@RestController
@RequestMapping("/api/admin/students")
@PreAuthorize("hasRole('ADMIN')")
public class StudentController {

    private final UserManagementService userService;

    public StudentController(UserManagementService userService) {
        this.userService = userService;
    }

    @GetMapping
    public List<StudentDto> list() {
        return userService.listStudents();
    }

    @PostMapping
    public ResponseEntity<StudentDto> create(@Valid @RequestBody StudentRequest request) {
        return ResponseEntity.status(HttpStatus.CREATED).body(userService.createStudent(request));
    }

    @PutMapping("/{id}")
    public StudentDto update(@PathVariable Long id, @Valid @RequestBody StudentRequest request) {
        return userService.updateStudent(id, request);
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> delete(@PathVariable Long id) {
        userService.deleteStudent(id);
        return ResponseEntity.noContent().build();
    }
}
