package com.school.management.note.dto;

import java.math.*;
import jakarta.validation.constraints.*;

public record NoteEntry(Long id,@NotNull Long inscription,@NotNull BigDecimal valeur, String commentaire) {}
