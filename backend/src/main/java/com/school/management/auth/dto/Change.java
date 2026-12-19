package com.school.management.auth.dto;

import jakarta.validation.constraints.*;

public record Change(String previous,String password){}
