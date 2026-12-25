package com.edugestion.schooljee.controller;

import com.edugestion.schooljee.dto.user.TeacherDto;
import com.edugestion.schooljee.dto.user.TeacherRequest;
import com.edugestion.schooljee.service.UserManagementService;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;
import java.util.List;

@RestController
@RequestMapping("/api/admin/teachers")
@PreAuthorize("hasRole('ADMIN')")
public class TeacherController {

    private final UserManagementService userService;

    public TeacherController(UserManagementService userService) {
        this.userService = userService;
    }

    @GetMapping
    public List<TeacherDto> list() {
        return userService.listTeachers();
    }

    @PostMapping
    public ResponseEntity<TeacherDto> create(@Valid @RequestBody TeacherRequest request) {
        return ResponseEntity.status(HttpStatus.CREATED).body(userService.createTeacher(request));
    }

    @PutMapping("/{id}")
    public TeacherDto update(@PathVariable Long id, @Valid @RequestBody TeacherRequest request) {
        return userService.updateTeacher(id, request);
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> delete(@PathVariable Long id) {
        userService.deleteTeacher(id);
        return ResponseEntity.noContent().build();
    }
}
