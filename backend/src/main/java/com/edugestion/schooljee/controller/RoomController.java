package com.edugestion.schooljee.controller;

import com.edugestion.schooljee.dto.academic.RoomDto;
import com.edugestion.schooljee.dto.academic.RoomRequest;
import com.edugestion.schooljee.service.AcademicManagementService;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;
import java.util.List;

@RestController
@RequestMapping("/api/admin/rooms")
@PreAuthorize("hasRole('ADMIN')")
public class RoomController {

    private final AcademicManagementService academicService;

    public RoomController(AcademicManagementService academicService) {
        this.academicService = academicService;
    }

    @GetMapping
    public List<RoomDto> list() {
        return academicService.listRooms();
    }

    @PostMapping
    public ResponseEntity<RoomDto> create(@Valid @RequestBody RoomRequest request) {
        return ResponseEntity.status(HttpStatus.CREATED).body(academicService.createRoom(request));
    }

    @PutMapping("/{id}")
    public RoomDto update(@PathVariable Long id, @Valid @RequestBody RoomRequest request) {
        return academicService.updateRoom(id, request);
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> delete(@PathVariable Long id) {
        academicService.deleteRoom(id);
        return ResponseEntity.noContent().build();
    }
}
