package com.edugestion.schooljee.controller;

import com.edugestion.schooljee.dto.academic.TrackDto;
import com.edugestion.schooljee.dto.academic.TrackRequest;
import com.edugestion.schooljee.service.AcademicManagementService;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;
import java.util.List;

@RestController
@RequestMapping("/api/admin/tracks")
@PreAuthorize("hasRole('ADMIN')")
public class TrackController {

    private final AcademicManagementService academicService;

    public TrackController(AcademicManagementService academicService) {
        this.academicService = academicService;
    }

    @GetMapping
    public List<TrackDto> list() {
        return academicService.listTracks();
    }

    @PostMapping
    public ResponseEntity<TrackDto> create(@Valid @RequestBody TrackRequest request) {
        return ResponseEntity.status(HttpStatus.CREATED).body(academicService.createTrack(request));
    }

    @PutMapping("/{id}")
    public TrackDto update(@PathVariable Long id, @Valid @RequestBody TrackRequest request) {
        return academicService.updateTrack(id, request);
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> delete(@PathVariable Long id) {
        academicService.deleteTrack(id);
        return ResponseEntity.noContent().build();
    }
}
