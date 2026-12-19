package com.school.management.common.mapper;

import com.school.management.common.entity.Row;

public interface DtoMapper<E extends Row,D> {
    E toEntity(D dto);
    D toDto(E entity);
}
