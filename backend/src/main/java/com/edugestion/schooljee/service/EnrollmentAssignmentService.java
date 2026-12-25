package com.edugestion.schooljee.service;

import com.edugestion.schooljee.config.ApiException;
import com.edugestion.schooljee.dto.operations.*;
import com.edugestion.schooljee.entity.*;
import com.edugestion.schooljee.repository.*;
import com.edugestion.schooljee.util.DateHelper;
import org.springframework.http.HttpStatus;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import java.math.BigDecimal;
import java.time.LocalDate;
import java.util.List;
import java.util.UUID;

@Service
public class EnrollmentAssignmentService {

    private final InscriptionRepository inscriptionRepository;
    private final AffectationRepository affectationRepository;
    private final EleveRepository eleveRepository;
    private final EnseignantRepository enseignantRepository;
    private final ClasseRepository classeRepository;
    private final MatiereRepository matiereRepository;
    private final AnneeScolaireRepository anneeRepository;
    private final UtilisateurRepository utilisateurRepository;
    private final PasswordEncoder passwordEncoder;

    public EnrollmentAssignmentService(
        InscriptionRepository inscriptionRepository,
        AffectationRepository affectationRepository,
        EleveRepository eleveRepository,
        EnseignantRepository enseignantRepository,
        ClasseRepository classeRepository,
        MatiereRepository matiereRepository,
        AnneeScolaireRepository anneeRepository,
        UtilisateurRepository utilisateurRepository,
        PasswordEncoder passwordEncoder
    ) {
        this.inscriptionRepository = inscriptionRepository;
        this.affectationRepository = affectationRepository;
        this.eleveRepository = eleveRepository;
        this.enseignantRepository = enseignantRepository;
        this.classeRepository = classeRepository;
        this.matiereRepository = matiereRepository;
        this.anneeRepository = anneeRepository;
        this.utilisateurRepository = utilisateurRepository;
        this.passwordEncoder = passwordEncoder;
    }

    // ==================== INSCRIPTIONS ====================

    @Transactional(readOnly = true)
    public List<EnrollmentDto> listEnrollments() {
        return inscriptionRepository.findAllByOrderByDateInscriptionDescIdDesc().stream()
            .map(this::toEnrollmentDto)
            .toList();
    }

    @Transactional
    public EnrollmentDto createEnrollment(EnrollmentRequest request) {
        Classe classe = resolveClass(request.classId(), request.requestedClass(), request.schoolYearId());
        AnneeScolaire schoolYear = request.schoolYearId() != null
            ? anneeRepository.findById(request.schoolYearId())
                .orElseThrow(() -> new ApiException(HttpStatus.NOT_FOUND, "Année scolaire introuvable."))
            : classe.getAnneeScolaire();

        // Business rule: enrollment's class must belong to the same school year
        if (!classe.getAnneeScolaire().getId().equals(schoolYear.getId())) {
            throw new ApiException(
                HttpStatus.BAD_REQUEST,
                "La classe sélectionnée n'appartient pas à l'année scolaire demandée."
            );
        }

        String rawStatus = normalizeEnrollmentStatus(request.status());
        if ("ACTIVE".equals(rawStatus)) {
            enforceClassCapacity(classe, null);
        }

        Eleve eleve = resolveOrCreateStudent(request);
        if ("ACTIVE".equals(rawStatus)
            && inscriptionRepository.existsByEleveIdAndAnneeScolaireIdAndStatut(
                eleve.getId(), schoolYear.getId(), "ACTIVE"
            )) {
            throw new ApiException(
                HttpStatus.CONFLICT,
                "Cet élève possède déjà une inscription active pour cette année scolaire."
            );
        }

        Inscription ins = new Inscription();
        ins.setEleve(eleve);
        ins.setClasse(classe);
        ins.setAnneeScolaire(schoolYear);
        ins.setDateInscription(LocalDate.now());
        ins.setStatut(rawStatus);
        return toEnrollmentDto(inscriptionRepository.save(ins));
    }

    @Transactional
    public EnrollmentDto updateEnrollmentStatus(Long id, String status) {
        Inscription ins = inscriptionRepository.findById(id)
            .orElseThrow(() -> new ApiException(HttpStatus.NOT_FOUND, "Dossier d'inscription introuvable."));

        String nextStatus = normalizeEnrollmentStatus(status);
        if ("ACTIVE".equals(nextStatus) && !"ACTIVE".equals(ins.getStatut())) {
            enforceClassCapacity(ins.getClasse(), ins.getId());
            if (inscriptionRepository.existsByEleveIdAndAnneeScolaireIdAndStatutAndIdNot(
                ins.getEleve().getId(),
                ins.getAnneeScolaire().getId(),
                "ACTIVE",
                ins.getId()
            )) {
                throw new ApiException(
                    HttpStatus.CONFLICT,
                    "Cet élève possède déjà une inscription active pour cette année scolaire."
                );
            }
        }

        ins.setStatut(nextStatus);
        return toEnrollmentDto(inscriptionRepository.save(ins));
    }

    @Transactional
    public void deleteEnrollment(Long id) {
        Inscription ins = inscriptionRepository.findById(id)
            .orElseThrow(() -> new ApiException(HttpStatus.NOT_FOUND, "Dossier d'inscription introuvable."));
        inscriptionRepository.delete(ins);
    }

    // ==================== AFFECTATIONS ====================

    @Transactional(readOnly = true)
    public List<AssignmentDto> listAssignments(Long classId) {
        List<Affectation> items = classId != null
            ? affectationRepository.findByClasseId(classId)
            : affectationRepository.findAll();
        return items.stream().map(this::toAssignmentDto).toList();
    }

    @Transactional
    public AssignmentDto createAssignment(AssignmentRequest request) {
        Enseignant teacher = resolveTeacher(request.teacherId(), request.teacherName());
        Classe classe = resolveClass(request.classId(), request.className(), null);
        Matiere matiere = resolveSubject(request.subjectId(), request.subjectName());

        if (affectationRepository.existsByEnseignantIdAndClasseIdAndMatiereId(
            teacher.getId(), classe.getId(), matiere.getId()
        )) {
            throw new ApiException(
                HttpStatus.CONFLICT,
                "Cette affectation (enseignant / classe / matière) existe déjà."
            );
        }

        Affectation aff = new Affectation();
        aff.setEnseignant(teacher);
        aff.setClasse(classe);
        aff.setMatiere(matiere);
        aff.setCoefficient(resolveCoefficient(request));
        return toAssignmentDto(affectationRepository.save(aff));
    }

    @Transactional
    public AssignmentDto updateAssignment(Long id, AssignmentRequest request) {
        Affectation aff = affectationRepository.findById(id)
            .orElseThrow(() -> new ApiException(HttpStatus.NOT_FOUND, "Affectation introuvable."));

        Enseignant teacher = resolveTeacher(request.teacherId(), request.teacherName());
        Classe classe = resolveClass(request.classId(), request.className(), null);
        Matiere matiere = resolveSubject(request.subjectId(), request.subjectName());

        if (affectationRepository.existsByEnseignantIdAndClasseIdAndMatiereIdAndIdNot(
            teacher.getId(), classe.getId(), matiere.getId(), id
        )) {
            throw new ApiException(
                HttpStatus.CONFLICT,
                "Cette affectation (enseignant / classe / matière) existe déjà."
            );
        }

        aff.setEnseignant(teacher);
        aff.setClasse(classe);
        aff.setMatiere(matiere);
        aff.setCoefficient(resolveCoefficient(request));
        return toAssignmentDto(affectationRepository.save(aff));
    }

    @Transactional
    public void deleteAssignment(Long id) {
        Affectation aff = affectationRepository.findById(id)
            .orElseThrow(() -> new ApiException(HttpStatus.NOT_FOUND, "Affectation introuvable."));
        affectationRepository.delete(aff);
    }

    // ==================== HELPERS ====================

    private void enforceClassCapacity(Classe classe, Long excludeEnrollmentId) {
        if (classe.getCapacite() == null) {
            return;
        }
        long activeCount = inscriptionRepository.countByClasseIdAndStatut(classe.getId(), "ACTIVE");
        if (excludeEnrollmentId != null) {
            Inscription existing = inscriptionRepository.findById(excludeEnrollmentId).orElse(null);
            if (existing != null && "ACTIVE".equals(existing.getStatut())) {
                activeCount = Math.max(0, activeCount - 1);
            }
        }
        if (activeCount >= classe.getCapacite()) {
            throw new ApiException(
                HttpStatus.CONFLICT,
                "Capacité maximale atteinte pour la classe " + classe.getNom()
                    + " (" + classe.getCapacite() + " places)."
            );
        }
    }

    private Eleve resolveOrCreateStudent(EnrollmentRequest request) {
        if (request.studentId() != null) {
            return eleveRepository.findById(request.studentId())
                .orElseThrow(() -> new ApiException(HttpStatus.NOT_FOUND, "Élève introuvable."));
        }

        String fullName = request.studentName().trim();
        Eleve matched = eleveRepository.findAll().stream()
            .filter(e -> (e.getPrenom() + " " + e.getNom()).equalsIgnoreCase(fullName)
                || (e.getNom() + " " + e.getPrenom()).equalsIgnoreCase(fullName))
            .findFirst()
            .orElse(null);
        if (matched != null) {
            return matched;
        }

        String[] parts = splitFullName(fullName);
        String email = (parts[0].toLowerCase().replaceAll("[^a-z0-9]", "") + "."
            + parts[1].toLowerCase().replaceAll("[^a-z0-9]", "")
            + "@eleve.lycee.fr");
        if (utilisateurRepository.existsByEmailIgnoreCase(email)) {
            email = "eleve." + UUID.randomUUID().toString().substring(0, 6) + "@eleve.lycee.fr";
        }

        Utilisateur account = new Utilisateur();
        account.setEmail(email);
        account.setPasswordHash(passwordEncoder.encode("Eleve2026!"));
        account.setRole("ELEVE");
        account.setActif("O");
        Utilisateur savedAccount = utilisateurRepository.save(account);

        Eleve created = new Eleve();
        created.setUtilisateur(savedAccount);
        created.setMatricule("EL-2026-" + UUID.randomUUID().toString().substring(0, 6).toUpperCase());
        created.setPrenom(parts[0]);
        created.setNom(parts[1]);
        created.setDateNaissance(DateHelper.parseDate(request.birthDate(), "date de naissance"));
        created.setTelephone(request.guardianContact());
        return eleveRepository.save(created);
    }

    private Classe resolveClass(Long classId, String className, Long schoolYearId) {
        if (classId != null) {
            return classeRepository.findById(classId)
                .orElseThrow(() -> new ApiException(HttpStatus.NOT_FOUND, "Classe introuvable."));
        }
        if (className == null || className.isBlank()) {
            throw new ApiException(HttpStatus.BAD_REQUEST, "La classe est obligatoire.");
        }
        List<Classe> candidates = schoolYearId != null
            ? classeRepository.findByAnneeScolaireId(schoolYearId)
            : classeRepository.findAll();

        return candidates.stream()
            .filter(c -> c.getNom().equalsIgnoreCase(className.trim()))
            .findFirst()
            .orElseThrow(() -> new ApiException(HttpStatus.NOT_FOUND, "Classe introuvable : " + className));
    }

    private Enseignant resolveTeacher(Long teacherId, String teacherName) {
        if (teacherId != null) {
            return enseignantRepository.findById(teacherId)
                .orElseThrow(() -> new ApiException(HttpStatus.NOT_FOUND, "Enseignant introuvable."));
        }
        if (teacherName == null || teacherName.isBlank()) {
            throw new ApiException(HttpStatus.BAD_REQUEST, "L'enseignant est obligatoire.");
        }
        String q = teacherName.trim();
        return enseignantRepository.findAll().stream()
            .filter(t -> (t.getPrenom() + " " + t.getNom()).equalsIgnoreCase(q)
                || (t.getNom() + " " + t.getPrenom()).equalsIgnoreCase(q))
            .findFirst()
            .orElseThrow(() -> new ApiException(HttpStatus.NOT_FOUND, "Enseignant introuvable : " + q));
    }

    private Matiere resolveSubject(Long subjectId, String subjectName) {
        if (subjectId != null) {
            return matiereRepository.findById(subjectId)
                .orElseThrow(() -> new ApiException(HttpStatus.NOT_FOUND, "Matière introuvable."));
        }
        if (subjectName == null || subjectName.isBlank()) {
            throw new ApiException(HttpStatus.BAD_REQUEST, "La matière est obligatoire.");
        }
        String q = subjectName.trim();
        return matiereRepository.findAll().stream()
            .filter(m -> m.getNom().equalsIgnoreCase(q) || m.getCode().equalsIgnoreCase(q))
            .findFirst()
            .orElseThrow(() -> new ApiException(HttpStatus.NOT_FOUND, "Matière introuvable : " + q));
    }

    private BigDecimal resolveCoefficient(AssignmentRequest request) {
        if (request.coefficient() != null && request.coefficient().compareTo(BigDecimal.ZERO) > 0) {
            return request.coefficient();
        }
        if (request.weeklyHours() != null && request.weeklyHours() > 0) {
            return BigDecimal.valueOf(request.weeklyHours());
        }
        return BigDecimal.ONE;
    }

    private String normalizeEnrollmentStatus(String status) {
        if (status == null || status.isBlank()) return "ACTIVE";
        return switch (status.trim().toUpperCase()) {
            case "VALIDÉE", "VALIDEE", "ACTIVE" -> "ACTIVE";
            case "REFUSÉE", "REFUSEE", "ANNULEE", "ANNULÉE" -> "ANNULEE";
            case "TERMINEE", "TERMINÉE" -> "TERMINEE";
            case "TRANSFEREE", "TRANSFÉRÉE" -> "TRANSFEREE";
            default -> "ACTIVE";
        };
    }

    private EnrollmentDto toEnrollmentDto(Inscription ins) {
        String uiStatus = switch (ins.getStatut()) {
            case "ACTIVE", "TERMINEE" -> "Validée";
            case "ANNULEE" -> "Refusée";
            case "TRANSFEREE" -> "Refusée";
            default -> "En attente";
        };
        return new EnrollmentDto(
            String.valueOf(ins.getId()),
            String.format("INS-%d-%03d", ins.getDateInscription().getYear(), ins.getId()),
            String.valueOf(ins.getEleve().getId()),
            ins.getEleve().getPrenom() + " " + ins.getEleve().getNom(),
            String.valueOf(ins.getClasse().getId()),
            ins.getClasse().getNom(),
            String.valueOf(ins.getAnneeScolaire().getId()),
            DateHelper.formatDateFr(ins.getDateInscription()),
            uiStatus,
            ins.getStatut(),
            DateHelper.formatDateFr(ins.getEleve().getDateNaissance()),
            ins.getEleve().getTelephone(),
            "Année scolaire " + ins.getAnneeScolaire().getLibelle()
        );
    }

    private AssignmentDto toAssignmentDto(Affectation aff) {
        int hours = aff.getCoefficient() != null ? aff.getCoefficient().intValue() : 1;
        return new AssignmentDto(
            String.valueOf(aff.getId()),
            String.valueOf(aff.getEnseignant().getId()),
            aff.getEnseignant().getPrenom() + " " + aff.getEnseignant().getNom(),
            String.valueOf(aff.getMatiere().getId()),
            aff.getMatiere().getNom(),
            String.valueOf(aff.getClasse().getId()),
            aff.getClasse().getNom(),
            aff.getCoefficient(),
            Math.max(1, hours),
            aff.getCoefficient() != null && aff.getCoefficient().compareTo(BigDecimal.valueOf(4)) >= 0
                ? "Prof. principal"
                : "Intervenant"
        );
    }

    private String[] splitFullName(String fullName) {
        int idx = fullName.indexOf(' ');
        if (idx <= 0) {
            return new String[] { fullName, "EduGestion" };
        }
        return new String[] { fullName.substring(0, idx), fullName.substring(idx + 1) };
    }
}
