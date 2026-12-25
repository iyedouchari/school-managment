package com.edugestion.schooljee.dto.auth;

public record UserProfileDto(
    String id,
    String firstName,
    String lastName,
    String email,
    String role,
    String roleLabel,
    String status
) {}
