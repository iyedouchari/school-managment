package com.school.management.absence.dto;

import jakarta.validation.constraints.*;

public record AbsenceEntry(Long id,@NotNull Long inscription,@NotBlank String statut, String justification) {}
