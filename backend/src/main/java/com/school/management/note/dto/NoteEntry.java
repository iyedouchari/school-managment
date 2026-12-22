package com.school.management.note.dto;

import java.math.*;
import jakarta.validation.constraints.*;

public record NoteEntry(Long id,@NotNull Long inscription,@NotNull @Digits(integer=10,fraction=4) BigDecimal valeur, @Size(max=500) String commentaire) {}
