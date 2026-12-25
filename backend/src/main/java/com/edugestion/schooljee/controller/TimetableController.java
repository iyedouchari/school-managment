package com.edugestion.schooljee.controller;

import com.edugestion.schooljee.dto.operations.TimetableSessionDto;
import com.edugestion.schooljee.dto.operations.TimetableSessionRequest;
import com.edugestion.schooljee.service.TimetableService;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;
import java.util.List;

@RestController
@RequestMapping("/api/admin/timetable")
@PreAuthorize("hasRole('ADMIN')")
public class TimetableController {

    private final TimetableService timetableService;

    public TimetableController(TimetableService timetableService) {
        this.timetableService = timetableService;
    }

    @GetMapping
    public List<TimetableSessionDto> list(@RequestParam(required = false) Long classId) {
        return timetableService.listSessions(classId);
    }

    @PostMapping
    public ResponseEntity<TimetableSessionDto> create(@RequestBody TimetableSessionRequest request) {
        return ResponseEntity.status(HttpStatus.CREATED).body(timetableService.createSession(request));
    }

    @PutMapping("/{id}")
    public TimetableSessionDto update(
        @PathVariable Long id,
        @RequestBody TimetableSessionRequest request
    ) {
        return timetableService.updateSession(id, request);
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> delete(@PathVariable Long id) {
        timetableService.deleteSession(id);
        return ResponseEntity.noContent().build();
    }
}
