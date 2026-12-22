package com.school.management.dashboard.controller;

import com.school.management.dashboard.dto.Overview;
import com.school.management.auth.service.AuthService;
import com.school.management.dashboard.dto.Summary;
import com.school.management.dashboard.service.DashboardService;
import java.util.*;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.security.oauth2.jwt.Jwt;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/v1/me")
public class DashboardController {
    private final AuthService accounts;
    private final DashboardService service;
    public DashboardController(AuthService accounts, DashboardService service){
        this.accounts=accounts;
        this.service=service;
    }
    @GetMapping("/dashboard")
    public Overview overview(@AuthenticationPrincipal Jwt jwt){
        return service.overview(accounts.current(jwt));
    }
    @GetMapping("/statistiques")
    public List<Summary> stats(@AuthenticationPrincipal Jwt jwt){
        return service.stats(accounts.current(jwt));
    }
    @GetMapping("/contacts")
    public Map<Long,String> contacts(@AuthenticationPrincipal Jwt jwt){
        return service.contacts(accounts.current(jwt));
    }
}
