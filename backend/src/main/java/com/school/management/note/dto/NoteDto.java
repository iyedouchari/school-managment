package com.school.management.note.dto;

import java.math.*;
import com.fasterxml.jackson.annotation.JsonProperty;
import com.school.management.evaluation.dto.EvaluationDto;
import com.school.management.affectation.dto.AffectationDto;
import jakarta.validation.constraints.*;

public record NoteDto(
    Long id,
    @NotNull Long evaluation,
    @NotNull Long inscription,
    @NotNull @Digits(integer=10,fraction=4) BigDecimal valeur,
    @Size(max=500) String commentaire,
    @JsonProperty(access=JsonProperty.Access.READ_ONLY) Archive archive,
    @JsonProperty(access=JsonProperty.Access.READ_ONLY) java.time.LocalDateTime dateSaisie
) {
    public record Archive(EvaluationDto evaluation,AffectationDto cours,String enseignant) {}

    public NoteDto(Long id,Long evaluation,Long inscription,BigDecimal valeur,String commentaire){
        this(id,evaluation,inscription,valeur,commentaire,null,null);
    }
}
