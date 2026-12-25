package com.edugestion.schooljee.service;

import com.edugestion.schooljee.config.ApiException;
import com.edugestion.schooljee.dto.operations.TimetableSessionDto;
import com.edugestion.schooljee.dto.operations.TimetableSessionRequest;
import com.edugestion.schooljee.entity.*;
import com.edugestion.schooljee.repository.*;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import java.math.BigDecimal;
import java.time.DayOfWeek;
import java.time.LocalDate;
import java.time.LocalDateTime;
import java.time.LocalTime;
import java.util.List;
import java.util.Map;

@Service
public class TimetableService {

    // Canonical reference Monday for grid-based day/slot scheduling
    private static final LocalDate REFERENCE_MONDAY = LocalDate.of(2026, 9, 7);

    private static final Map<String, Integer> DAY_OFFSET = Map.of(
        "Lundi", 0,
        "Mardi", 1,
        "Mercredi", 2,
        "Jeudi", 3,
        "Vendredi", 4
    );

    private static final Map<DayOfWeek, String> DAY_NAMES_FR = Map.of(
        DayOfWeek.MONDAY, "Lundi",
        DayOfWeek.TUESDAY, "Mardi",
        DayOfWeek.WEDNESDAY, "Mercredi",
        DayOfWeek.THURSDAY, "Jeudi",
        DayOfWeek.FRIDAY, "Vendredi"
    );

    private final SeanceRepository seanceRepository;
    private final AffectationRepository affectationRepository;
    private final SalleRepository salleRepository;
    private final ClasseRepository classeRepository;
    private final EnseignantRepository enseignantRepository;
    private final MatiereRepository matiereRepository;
    private final InscriptionRepository inscriptionRepository;

    public TimetableService(
        SeanceRepository seanceRepository,
        AffectationRepository affectationRepository,
        SalleRepository salleRepository,
        ClasseRepository classeRepository,
        EnseignantRepository enseignantRepository,
        MatiereRepository matiereRepository,
        InscriptionRepository inscriptionRepository
    ) {
        this.seanceRepository = seanceRepository;
        this.affectationRepository = affectationRepository;
        this.salleRepository = salleRepository;
        this.classeRepository = classeRepository;
        this.enseignantRepository = enseignantRepository;
        this.matiereRepository = matiereRepository;
        this.inscriptionRepository = inscriptionRepository;
    }

    @Transactional(readOnly = true)
    public List<TimetableSessionDto> listSessions(Long classId) {
        List<Seance> sessions = classId != null
            ? seanceRepository.findByAffectationClasseIdOrderByDateDebutAsc(classId)
            : seanceRepository.findAll();
        return sessions.stream().map(this::toDto).toList();
    }

    @Transactional
    public TimetableSessionDto createSession(TimetableSessionRequest request) {
        Affectation affectation = resolveAffectation(request);
        Salle salle = resolveSalle(request);
        LocalDateTime[] window = resolveTimeWindow(request);
        LocalDateTime start = window[0];
        LocalDateTime end = window[1];

        validateSessionConstraints(affectation, salle, start, end, null);

        Seance seance = new Seance();
        seance.setAffectation(affectation);
        seance.setSalle(salle);
        seance.setDateDebut(start);
        seance.setDateFin(end);
        seance.setTypeSeance(normalizeSessionType(request.typeSeance()));
        return toDto(seanceRepository.save(seance));
    }

    @Transactional
    public TimetableSessionDto updateSession(Long id, TimetableSessionRequest request) {
        Seance seance = seanceRepository.findById(id)
            .orElseThrow(() -> new ApiException(HttpStatus.NOT_FOUND, "Séance introuvable."));

        Affectation affectation = resolveAffectation(request);
        Salle salle = resolveSalle(request);
        LocalDateTime[] window = resolveTimeWindow(request);
        LocalDateTime start = window[0];
        LocalDateTime end = window[1];

        validateSessionConstraints(affectation, salle, start, end, id);

        seance.setAffectation(affectation);
        seance.setSalle(salle);
        seance.setDateDebut(start);
        seance.setDateFin(end);
        seance.setTypeSeance(normalizeSessionType(request.typeSeance()));
        return toDto(seanceRepository.save(seance));
    }

    @Transactional
    public void deleteSession(Long id) {
        Seance seance = seanceRepository.findById(id)
            .orElseThrow(() -> new ApiException(HttpStatus.NOT_FOUND, "Séance introuvable."));
        seanceRepository.delete(seance);
    }

    /**
     * Enforces all Schema V2 timetable rules inside a database transaction:
     * 1. End time strictly after start time
     * 2. Room capacity >= active enrolled students in class
     * 3. No overlapping session for the same room, teacher, or class
     */
    private void validateSessionConstraints(
        Affectation affectation,
        Salle salle,
        LocalDateTime start,
        LocalDateTime end,
        Long excludeId
    ) {
        if (!end.isAfter(start)) {
            throw new ApiException(
                HttpStatus.BAD_REQUEST,
                "L'heure de fin doit être strictement postérieure à l'heure de début."
            );
        }

        long activeStudents = inscriptionRepository.countByClasseIdAndStatut(
            affectation.getClasse().getId(),
            "ACTIVE"
        );
        if (salle.getCapacite() != null && activeStudents > salle.getCapacite()) {
            throw new ApiException(
                HttpStatus.CONFLICT,
                "Capacité de la salle " + salle.getNumero() + " insuffisante ("
                    + salle.getCapacite() + " places pour " + activeStudents + " élèves inscrits)."
            );
        }

        List<Seance> roomOverlaps = seanceRepository.findOverlappingByRoom(
            salle.getId(), start, end, excludeId
        );
        if (!roomOverlaps.isEmpty()) {
            String otherClass = roomOverlaps.get(0).getAffectation().getClasse().getNom();
            throw new ApiException(
                HttpStatus.CONFLICT,
                "La salle " + salle.getNumero() + " est déjà occupée par " + otherClass + " sur ce créneau."
            );
        }

        List<Seance> teacherOverlaps = seanceRepository.findOverlappingByTeacher(
            affectation.getEnseignant().getId(), start, end, excludeId
        );
        if (!teacherOverlaps.isEmpty()) {
            Enseignant teacher = affectation.getEnseignant();
            String otherClass = teacherOverlaps.get(0).getAffectation().getClasse().getNom();
            throw new ApiException(
                HttpStatus.CONFLICT,
                teacher.getPrenom() + " " + teacher.getNom()
                    + " enseigne déjà en " + otherClass + " sur ce créneau."
            );
        }

        List<Seance> classOverlaps = seanceRepository.findOverlappingByClass(
            affectation.getClasse().getId(), start, end, excludeId
        );
        if (!classOverlaps.isEmpty()) {
            throw new ApiException(
                HttpStatus.CONFLICT,
                "La classe " + affectation.getClasse().getNom()
                    + " a déjà une séance planifiée sur ce créneau."
            );
        }
    }

    private Affectation resolveAffectation(TimetableSessionRequest request) {
        if (request.affectationId() != null) {
            return affectationRepository.findById(request.affectationId())
                .orElseThrow(() -> new ApiException(HttpStatus.NOT_FOUND, "Affectation introuvable."));
        }

        Classe classe = classeRepository.findAll().stream()
            .filter(c -> c.getNom().equalsIgnoreCase(safeTrim(request.className())))
            .findFirst()
            .orElseThrow(() -> new ApiException(
                HttpStatus.NOT_FOUND, "Classe introuvable : " + request.className()
            ));

        Enseignant teacher = enseignantRepository.findAll().stream()
            .filter(t -> (t.getPrenom() + " " + t.getNom()).equalsIgnoreCase(safeTrim(request.teacherFull()))
                || (t.getNom() + " " + t.getPrenom()).equalsIgnoreCase(safeTrim(request.teacherFull())))
            .findFirst()
            .orElseThrow(() -> new ApiException(
                HttpStatus.NOT_FOUND, "Enseignant introuvable : " + request.teacherFull()
            ));

        Matiere matiere = matiereRepository.findAll().stream()
            .filter(m -> m.getNom().equalsIgnoreCase(safeTrim(request.subjectName()))
                || m.getCode().equalsIgnoreCase(safeTrim(request.subjectName())))
            .findFirst()
            .orElseThrow(() -> new ApiException(
                HttpStatus.NOT_FOUND, "Matière introuvable : " + request.subjectName()
            ));

        return affectationRepository.findByClasseId(classe.getId()).stream()
            .filter(a -> a.getEnseignant().getId().equals(teacher.getId())
                && a.getMatiere().getId().equals(matiere.getId()))
            .findFirst()
            .orElseGet(() -> {
                Affectation created = new Affectation();
                created.setClasse(classe);
                created.setEnseignant(teacher);
                created.setMatiere(matiere);
                created.setCoefficient(BigDecimal.ONE);
                return affectationRepository.save(created);
            });
    }

    private Salle resolveSalle(TimetableSessionRequest request) {
        if (request.roomId() != null) {
            return salleRepository.findById(request.roomId())
                .orElseThrow(() -> new ApiException(HttpStatus.NOT_FOUND, "Salle introuvable."));
        }
        String code = safeTrim(request.roomCode());
        return salleRepository.findAll().stream()
            .filter(s -> s.getNumero().equalsIgnoreCase(code))
            .findFirst()
            .orElseThrow(() -> new ApiException(HttpStatus.NOT_FOUND, "Salle introuvable : " + code));
    }

    private LocalDateTime[] resolveTimeWindow(TimetableSessionRequest request) {
        if (request.dateDebut() != null && !request.dateDebut().isBlank()
            && request.dateFin() != null && !request.dateFin().isBlank()) {
            return new LocalDateTime[] {
                LocalDateTime.parse(request.dateDebut().trim()),
                LocalDateTime.parse(request.dateFin().trim())
            };
        }

        Integer offset = DAY_OFFSET.get(safeTrim(request.day()));
        if (offset == null) {
            throw new ApiException(HttpStatus.BAD_REQUEST, "Jour invalide : " + request.day());
        }
        LocalDate date = REFERENCE_MONDAY.plusDays(offset);

        String slot = safeTrim(request.slot()).replace("–", "-");
        String[] parts = slot.split("-");
        if (parts.length != 2) {
            throw new ApiException(HttpStatus.BAD_REQUEST, "Créneau horaire invalide : " + request.slot());
        }
        LocalTime startTime = LocalTime.parse(parts[0].trim());
        LocalTime endTime = LocalTime.parse(parts[1].trim());
        return new LocalDateTime[] {
            LocalDateTime.of(date, startTime),
            LocalDateTime.of(date, endTime)
        };
    }

    private String normalizeSessionType(String type) {
        if (type == null || type.isBlank()) return "COURS";
        String upper = type.trim().toUpperCase();
        return List.of("COURS", "TP", "EXAMEN", "AUTRE").contains(upper) ? upper : "COURS";
    }

    private TimetableSessionDto toDto(Seance s) {
        Affectation aff = s.getAffectation();
        Enseignant ens = aff.getEnseignant();
        String teacherFull = ens.getPrenom() + " " + ens.getNom();
        String teacherShort = ens.getPrenom().substring(0, 1).toUpperCase() + ". " + ens.getNom();
        String dayFr = DAY_NAMES_FR.getOrDefault(s.getDateDebut().getDayOfWeek(), "Lundi");
        String slot = String.format(
            "%02d:%02d – %02d:%02d",
            s.getDateDebut().getHour(),
            s.getDateDebut().getMinute(),
            s.getDateFin().getHour(),
            s.getDateFin().getMinute()
        );
        return new TimetableSessionDto(
            String.valueOf(s.getId()),
            String.valueOf(aff.getId()),
            String.valueOf(s.getSalle().getId()),
            aff.getClasse().getNom(),
            dayFr,
            slot,
            aff.getMatiere().getNom(),
            teacherShort,
            teacherFull,
            s.getSalle().getNumero(),
            s.getDateDebut().toString(),
            s.getDateFin().toString(),
            s.getTypeSeance(),
            "EXAMEN".equals(s.getTypeSeance()) || "TP".equals(s.getTypeSeance())
        );
    }

    private String safeTrim(String s) {
        return s == null ? "" : s.trim();
    }
}
