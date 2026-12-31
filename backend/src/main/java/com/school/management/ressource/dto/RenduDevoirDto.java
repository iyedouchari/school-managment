package com.school.management.ressource.dto;

import java.time.LocalDateTime;

public record RenduDevoirDto(
    Long id,
    Long ressource,
    Long inscription,
    String statut,
    String fichierNom,
    String fichierType,
    Boolean document,
    LocalDateTime dateRemise,
    String commentaire,
    LocalDateTime dateCorrection
) {}
