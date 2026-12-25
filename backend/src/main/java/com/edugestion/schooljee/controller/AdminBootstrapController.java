package com.edugestion.schooljee.controller;

import com.edugestion.schooljee.dto.operations.BootstrapDataDto;
import com.edugestion.schooljee.service.AcademicManagementService;
import com.edugestion.schooljee.service.EnrollmentAssignmentService;
import com.edugestion.schooljee.service.TimetableService;
import com.edugestion.schooljee.service.UserManagementService;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/admin/bootstrap")
@PreAuthorize("hasRole('ADMIN')")
public class AdminBootstrapController {

    private final AcademicManagementService academicService;
    private final UserManagementService userService;
    private final EnrollmentAssignmentService enrollmentAssignmentService;
    private final TimetableService timetableService;

    public AdminBootstrapController(
        AcademicManagementService academicService,
        UserManagementService userService,
        EnrollmentAssignmentService enrollmentAssignmentService,
        TimetableService timetableService
    ) {
        this.academicService = academicService;
        this.userService = userService;
        this.enrollmentAssignmentService = enrollmentAssignmentService;
        this.timetableService = timetableService;
    }

    @GetMapping
    public BootstrapDataDto loadAll() {
        return new BootstrapDataDto(
            academicService.listSchoolYears(),
            academicService.listPeriods(null),
            userService.listUsers(),
            userService.listStudents(),
            userService.listTeachers(),
            academicService.listTracks(),
            academicService.listLevels(),
            academicService.listClasses(),
            academicService.listSubjects(),
            academicService.listRooms(),
            enrollmentAssignmentService.listAssignments(null),
            enrollmentAssignmentService.listEnrollments(),
            timetableService.listSessions(null)
        );
    }
}
