package com.school.management.ressource.controller;

import com.school.management.auth.service.AuthService;
import com.school.management.ressource.dto.RenduDevoirDto;
import com.school.management.ressource.service.RenduDevoirService;
import jakarta.validation.Valid;
import jakarta.validation.constraints.*;
import java.util.*;
import org.springframework.http.*;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.security.oauth2.jwt.Jwt;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/v1/rendus")
public class RenduDevoirController {
    private final AuthService accounts;
    private final RenduDevoirService service;

    public RenduDevoirController(AuthService accounts, RenduDevoirService service) {
        this.accounts = accounts;
        this.service = service;
    }

    public record SubmitFile(@NotBlank @Size(max = 255) String fichierNom,
                             @NotBlank @Size(max = 6_800_000) String fichier) {}

    public record Comment(@NotBlank @Size(max = 1000) String commentaire) {}

    @GetMapping
    public List<RenduDevoirDto> list(@AuthenticationPrincipal Jwt jwt) {
        return service.list(accounts.current(jwt));
    }

    @PostMapping("/devoir/{ressourceId}/termine")
    public Map<String, Object> toggleDone(@AuthenticationPrincipal Jwt jwt, @PathVariable Long ressourceId) {
        return service.toggleDone(accounts.current(jwt), ressourceId);
    }

    @PostMapping("/devoir/{ressourceId}/fichier")
    public RenduDevoirDto submitFile(@AuthenticationPrincipal Jwt jwt, @PathVariable Long ressourceId,
                                     @Valid @RequestBody SubmitFile body) {
        return service.submitFile(accounts.current(jwt), ressourceId, body.fichierNom(), body.fichier());
    }

    @PutMapping("/{id}/commentaire")
    public RenduDevoirDto comment(@AuthenticationPrincipal Jwt jwt, @PathVariable Long id,
                                  @Valid @RequestBody Comment body) {
        return service.comment(accounts.current(jwt), id, body.commentaire());
    }

    @GetMapping("/{id}/fichier")
    public ResponseEntity<byte[]> download(@AuthenticationPrincipal Jwt jwt, @PathVariable Long id) {
        var rendu = service.download(accounts.current(jwt), id);
        MediaType type = MediaType.APPLICATION_OCTET_STREAM;
        if (rendu.fichierType != null) {
            try { type = MediaType.parseMediaType(rendu.fichierType); } catch (Exception ignored) {}
        }
        String name = rendu.fichierNom == null ? "rendu" : rendu.fichierNom;
        return ResponseEntity.ok()
            .cacheControl(CacheControl.noStore())
            .contentType(type)
            .header(HttpHeaders.CONTENT_DISPOSITION, "attachment; filename=\"" + name + "\"")
            .body(rendu.fichier);
    }
}
