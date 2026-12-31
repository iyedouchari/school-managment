package com.school.management.inscription.dto;

import java.time.*;
import jakarta.validation.constraints.*;

public record InscriptionDto(
    Long id,
    @NotNull Long eleve,
    @NotNull Long classe,
    @NotNull LocalDate entree,
    @NotBlank @Size(max=20) String statut
) {}
