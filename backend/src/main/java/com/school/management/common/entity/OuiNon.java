package com.school.management.common.entity;

import jakarta.persistence.AttributeConverter;
import jakarta.persistence.Converter;

@Converter
public class OuiNon implements AttributeConverter<Boolean,Character> {
    public Character convertToDatabaseColumn(Boolean value){
        return Boolean.TRUE.equals(value) ? 'O' : 'N';
    }

    public Boolean convertToEntityAttribute(Character value){
        return switch(value){
            case 'O' -> true;
            case 'N' -> false;
            default -> throw new IllegalArgumentException("Indicateur O/N invalide");
        };
    }
}
