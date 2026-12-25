package com.edugestion.schooljee.dto.user;

public record UserDto(
    String id,
    String fullName,
    String email,
    String role,
    String status,
    String lastLogin
) {}
