package com.edugestion.schooljee.dto.auth;

public record AuthResponse(
    String token,
    UserProfileDto user
) {}
