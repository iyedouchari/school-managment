package com.school.management.auth.dto;

import jakarta.validation.constraints.*;

public record Credentials(@NotBlank @Email String email,@NotBlank @Size(min=10,max=72) String password){}
