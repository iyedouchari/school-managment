package com.school.management.note.dto;

import java.math.*;
import jakarta.validation.constraints.*;

public record NoteDto(
    Long id,
    @NotNull Long evaluation,
    @NotNull Long inscription,
    @NotNull BigDecimal valeur,
    String commentaire
) {}
