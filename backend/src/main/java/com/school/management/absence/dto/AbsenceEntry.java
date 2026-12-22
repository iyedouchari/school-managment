package com.school.management.absence.dto;

import jakarta.validation.constraints.*;

public record AbsenceEntry(Long id,@NotNull Long inscription,@NotBlank String statut, @Size(max=1000) String justification) {}
