package com.school.management.absence.dto;

import jakarta.validation.constraints.*;
import java.time.LocalDateTime;
import com.fasterxml.jackson.annotation.JsonProperty;

public record AbsenceDto(
    Long id,
    @NotNull Long seance,
    @NotNull Long inscription,
    @NotBlank @Size(max=20) String statut,
    @Size(max=1000) String justification,
    @JsonProperty(access=JsonProperty.Access.READ_ONLY) LocalDateTime debut,
    @JsonProperty(access=JsonProperty.Access.READ_ONLY) LocalDateTime fin,
    @JsonProperty(access=JsonProperty.Access.READ_ONLY) Boolean annulee,
    @JsonProperty(access=JsonProperty.Access.READ_ONLY) String matiere,
    @JsonProperty(access=JsonProperty.Access.READ_ONLY) LocalDateTime dateSaisie
) {
    public AbsenceDto(Long id,Long seance,Long inscription,String statut,String justification){
        this(id,seance,inscription,statut,justification,null,null,null,null,null);
    }
}
