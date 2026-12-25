package com.edugestion.schooljee.dto.operations;

import com.edugestion.schooljee.dto.academic.*;
import com.edugestion.schooljee.dto.user.*;
import java.util.List;

public record BootstrapDataDto(
    List<SchoolYearDto> schoolYears,
    List<PeriodDto> periods,
    List<UserDto> users,
    List<StudentDto> students,
    List<TeacherDto> teachers,
    List<TrackDto> tracks,
    List<LevelDto> levels,
    List<ClassDto> classes,
    List<SubjectDto> subjects,
    List<RoomDto> rooms,
    List<AssignmentDto> assignments,
    List<EnrollmentDto> enrollments,
    List<TimetableSessionDto> timetable
) {}
