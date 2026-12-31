package com.school.management.ressource.service;

import com.school.management.affectation.entity.Affectation;
import com.school.management.common.repository.Catalog;
import com.school.management.common.validation.Scope;
import com.school.management.inscription.entity.Inscription;
import com.school.management.ressource.dto.RenduDevoirDto;
import com.school.management.ressource.entity.RenduDevoir;
import com.school.management.ressource.entity.Ressource;
import com.school.management.ressource.repository.RenduDevoirRepository;
import com.school.management.utilisateur.entity.Utilisateur;
import java.nio.charset.StandardCharsets;
import java.time.LocalDate;
import java.time.LocalDateTime;
import java.time.temporal.ChronoUnit;
import java.util.*;
import org.springframework.data.domain.Sort;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;
import static com.school.management.common.validation.Rules.*;

@Service
@Transactional
public class RenduDevoirService {
    private static final int MAX_BYTES = 5_000_000;
    private final Catalog db;
    private final RenduDevoirRepository repository;

    public RenduDevoirService(Catalog db, RenduDevoirRepository repository) {
        this.db = db;
        this.repository = repository;
    }

    @Transactional(readOnly = true)
    public List<RenduDevoirDto> list(Utilisateur user) {
        var scope = new Scope(db, user);
        return repository.findAll(Sort.by("id")).stream()
            .filter(r -> canRead(scope, r))
            .map(this::toDto)
            .toList();
    }

    public Map<String, Object> toggleDone(Utilisateur user, Long ressourceId) {
        db.lock();
        allow("ELEVE".equals(user.role));
        var ressource = db.get(Ressource.class, ressourceId);
        require("DEVOIR".equals(ressource.type) && !"RENDRE".equals(ressource.modeDevoir));
        var inscription = activeInscription(user, ressource);
        var existing = repository.findByRessourceAndInscription(ressource.id, inscription.id);
        if (existing.isPresent()) {
            repository.delete(existing.get());
            return Map.of("termine", false);
        }
        var rendu = new RenduDevoir();
        rendu.ressource = ressource.id;
        rendu.inscription = inscription.id;
        rendu.statut = "TERMINE";
        rendu.dateRemise = LocalDateTime.now().truncatedTo(ChronoUnit.MICROS);
        return Map.of("termine", true, "rendu", toDto(repository.save(rendu)));
    }

    public RenduDevoirDto submitFile(Utilisateur user, Long ressourceId, String fileName, String base64) {
        db.lock();
        allow("ELEVE".equals(user.role));
        var ressource = db.get(Ressource.class, ressourceId);
        require("DEVOIR".equals(ressource.type) && "RENDRE".equals(ressource.modeDevoir));
        var inscription = activeInscription(user, ressource);
        if (repository.findByRessourceAndInscription(ressource.id, inscription.id).isPresent()) {
            throw new ResponseStatusException(HttpStatus.CONFLICT, "Un rendu existe deja pour ce devoir.");
        }
        require(fileName != null && !fileName.isBlank() && base64 != null && !base64.isBlank());
        byte[] bytes;
        try {
            bytes = Base64.getDecoder().decode(base64);
        } catch (IllegalArgumentException ex) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST);
        }
        require(bytes.length > 0 && bytes.length <= MAX_BYTES);
        String cleanName = sanitizeFileName(fileName);
        String mime = detectAllowedMime(cleanName, bytes);

        var rendu = new RenduDevoir();
        rendu.ressource = ressource.id;
        rendu.inscription = inscription.id;
        boolean late = ressource.echeance != null && LocalDate.now().isAfter(ressource.echeance);
        rendu.statut = late ? "RENDU_EN_RETARD" : "RENDU";
        rendu.fichierNom = cleanName;
        rendu.fichierType = mime;
        rendu.fichier = bytes;
        rendu.dateRemise = LocalDateTime.now().truncatedTo(ChronoUnit.MICROS);
        return toDto(repository.save(rendu));
    }

    public RenduDevoirDto comment(Utilisateur user, Long renduId, String commentaire) {
        db.lock();
        allow("ENSEIGNANT".equals(user.role));
        var rendu = db.get(RenduDevoir.class, renduId);
        var ressource = db.get(Ressource.class, rendu.ressource);
        allow(new Scope(db, user).write(ressource));
        require(commentaire != null && !commentaire.isBlank() && commentaire.length() <= 1000);
        rendu.commentaire = commentaire.strip();
        rendu.statut = "CORRIGE";
        rendu.dateCorrection = LocalDateTime.now().truncatedTo(ChronoUnit.MICROS);
        return toDto(repository.save(rendu));
    }

    @Transactional(readOnly = true)
    public RenduDevoir download(Utilisateur user, Long renduId) {
        var rendu = db.get(RenduDevoir.class, renduId);
        var scope = new Scope(db, user);
        allow(!scope.admin && canRead(scope, rendu));
        if (rendu.fichier == null) throw new ResponseStatusException(HttpStatus.NOT_FOUND);
        return rendu;
    }

    private boolean canRead(Scope scope, RenduDevoir r) {
        if (scope.admin) return true;
        if (scope.teacher) return scope.read(db.get(Ressource.class, r.ressource));
        return scope.registrations.contains(r.inscription);
    }

    private Inscription activeInscription(Utilisateur user, Ressource ressource) {
        var scope = new Scope(db, user);
        allow(scope.read(ressource));
        var aff = db.get(Affectation.class, ressource.affectation);
        return db.all(Inscription.class).stream()
            .filter(i -> scope.registrations.contains(i.id) && i.classe.equals(aff.classe) && "ACTIVE".equals(i.statut))
            .findFirst()
            .orElseThrow(() -> new ResponseStatusException(HttpStatus.FORBIDDEN));
    }

    private static String sanitizeFileName(String raw) {
        String name = raw.replace('\\', '/');
        int idx = name.lastIndexOf('/');
        if (idx >= 0) name = name.substring(idx + 1);
        name = name.replaceAll("[^a-zA-Z0-9._-]", "_");
        if (name.length() > 200) name = name.substring(name.length() - 200);
        return name.isBlank() ? "rendu" : name;
    }

    private static String detectAllowedMime(String fileName, byte[] b) {
        String lower = fileName.toLowerCase(Locale.ROOT);
        if (lower.endsWith(".pdf") && b.length >= 5
                && new String(b, 0, 5, StandardCharsets.US_ASCII).equals("%PDF-")) {
            return "application/pdf";
        }
        if (lower.endsWith(".docx") && b.length >= 4
                && b[0] == 0x50 && b[1] == 0x4B && b[2] == 0x03 && b[3] == 0x04) {
            return "application/vnd.openxmlformats-officedocument.wordprocessingml.document";
        }
        if ((lower.endsWith(".jpg") || lower.endsWith(".jpeg")) && b.length >= 3
                && (b[0] & 0xFF) == 0xFF && (b[1] & 0xFF) == 0xD8 && (b[2] & 0xFF) == 0xFF) {
            return "image/jpeg";
        }
        if (lower.endsWith(".png") && b.length >= 4
                && (b[0] & 0xFF) == 0x89 && b[1] == 0x50 && b[2] == 0x4E && b[3] == 0x47) {
            return "image/png";
        }
        throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Format non supporte (PDF, DOCX, JPG, PNG uniquement).");
    }

    private RenduDevoirDto toDto(RenduDevoir r) {
        return new RenduDevoirDto(
            r.id, r.ressource, r.inscription, r.statut,
            r.fichierNom, r.fichierType, r.isDocument(),
            r.dateRemise, r.commentaire, r.dateCorrection
        );
    }
}
