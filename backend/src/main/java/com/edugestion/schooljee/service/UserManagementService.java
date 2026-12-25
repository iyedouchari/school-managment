package com.edugestion.schooljee.service;

import com.edugestion.schooljee.config.ApiException;
import com.edugestion.schooljee.dto.user.*;
import com.edugestion.schooljee.entity.*;
import com.edugestion.schooljee.repository.*;
import com.edugestion.schooljee.util.DateHelper;
import org.springframework.http.HttpStatus;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import java.time.LocalDate;
import java.util.List;
import java.util.UUID;

@Service
public class UserManagementService {

    private final UtilisateurRepository utilisateurRepository;
    private final EleveRepository eleveRepository;
    private final EnseignantRepository enseignantRepository;
    private final InscriptionRepository inscriptionRepository;
    private final ClasseRepository classeRepository;
    private final AnneeScolaireRepository anneeScolaireRepository;
    private final PasswordEncoder passwordEncoder;

    public UserManagementService(
        UtilisateurRepository utilisateurRepository,
        EleveRepository eleveRepository,
        EnseignantRepository enseignantRepository,
        InscriptionRepository inscriptionRepository,
        ClasseRepository classeRepository,
        AnneeScolaireRepository anneeScolaireRepository,
        PasswordEncoder passwordEncoder
    ) {
        this.utilisateurRepository = utilisateurRepository;
        this.eleveRepository = eleveRepository;
        this.enseignantRepository = enseignantRepository;
        this.inscriptionRepository = inscriptionRepository;
        this.classeRepository = classeRepository;
        this.anneeScolaireRepository = anneeScolaireRepository;
        this.passwordEncoder = passwordEncoder;
    }

    // ==================== UTILISATEUR ====================

    @Transactional(readOnly = true)
    public List<UserDto> listUsers() {
        return utilisateurRepository.findAll().stream()
            .map(this::toUserDto)
            .toList();
    }

    @Transactional
    public UserDto createUser(UserRequest request) {
        String email = request.email().trim().toLowerCase();
        if (utilisateurRepository.existsByEmailIgnoreCase(email)) {
            throw new ApiException(HttpStatus.CONFLICT, "Cet email est déjà utilisé.");
        }

        Utilisateur user = new Utilisateur();
        user.setEmail(email);
        String rawPassword = (request.password() != null && !request.password().isBlank())
            ? request.password()
            : "EduGestion2026!";
        user.setPasswordHash(passwordEncoder.encode(rawPassword));
        user.setRole(request.role());
        user.setActif(statusToActif(request.status()));
        Utilisateur saved = utilisateurRepository.save(user);

        ensureRoleProfileConsistency(saved, request.fullName(), null, null);
        return toUserDto(saved);
    }

    @Transactional
    public UserDto updateUser(Long id, UserRequest request) {
        Utilisateur user = utilisateurRepository.findById(id)
            .orElseThrow(() -> new ApiException(HttpStatus.NOT_FOUND, "Utilisateur introuvable."));

        String email = request.email().trim().toLowerCase();
        if (!user.getEmail().equalsIgnoreCase(email) && utilisateurRepository.existsByEmailIgnoreCase(email)) {
            throw new ApiException(HttpStatus.CONFLICT, "Cet email est déjà utilisé.");
        }

        user.setEmail(email);
        user.setRole(request.role());
        user.setActif(statusToActif(request.status()));
        if (request.password() != null && !request.password().isBlank()) {
            user.setPasswordHash(passwordEncoder.encode(request.password()));
        }

        Utilisateur saved = utilisateurRepository.save(user);
        ensureRoleProfileConsistency(saved, request.fullName(), null, null);
        return toUserDto(saved);
    }

    @Transactional
    public UserDto updateUserStatus(Long id, String status) {
        Utilisateur user = utilisateurRepository.findById(id)
            .orElseThrow(() -> new ApiException(HttpStatus.NOT_FOUND, "Utilisateur introuvable."));
        user.setActif(statusToActif(status));
        return toUserDto(utilisateurRepository.save(user));
    }

    @Transactional
    public void deleteUser(Long id) {
        Utilisateur user = utilisateurRepository.findById(id)
            .orElseThrow(() -> new ApiException(HttpStatus.NOT_FOUND, "Utilisateur introuvable."));
        eleveRepository.findByUtilisateurId(id).ifPresent(eleveRepository::delete);
        enseignantRepository.findByUtilisateurId(id).ifPresent(enseignantRepository::delete);
        utilisateurRepository.delete(user);
    }

    // ==================== ELEVE ====================

    @Transactional(readOnly = true)
    public List<StudentDto> listStudents() {
        List<Inscription> allEnrollments = inscriptionRepository.findAllByOrderByDateInscriptionDescIdDesc();
        return eleveRepository.findAll().stream()
            .map(e -> toStudentDto(e, allEnrollments))
            .toList();
    }

    @Transactional
    public StudentDto createStudent(StudentRequest request) {
        if (eleveRepository.existsByMatriculeIgnoreCase(request.matricule().trim())) {
            throw new ApiException(HttpStatus.CONFLICT, "Ce matricule élève existe déjà.");
        }

        String[] parts = splitFullName(request.fullName());
        String email = resolveEmail(request.email(), parts[0], parts[1], "eleve.lycee.fr");
        if (utilisateurRepository.existsByEmailIgnoreCase(email)) {
            email = request.matricule().trim().toLowerCase() + "@eleve.lycee.fr";
        }

        Utilisateur account = new Utilisateur();
        account.setEmail(email);
        account.setPasswordHash(passwordEncoder.encode("Eleve2026!"));
        account.setRole("ELEVE");
        account.setActif("O");
        Utilisateur savedAccount = utilisateurRepository.save(account);

        Eleve eleve = new Eleve();
        eleve.setUtilisateur(savedAccount);
        eleve.setMatricule(request.matricule().trim());
        eleve.setPrenom(parts[0]);
        eleve.setNom(parts[1]);
        eleve.setDateNaissance(DateHelper.parseDate(request.birthDate(), "date de naissance"));
        eleve.setTelephone(request.guardianPhone());
        eleve.setAdresse(request.address());
        Eleve savedEleve = eleveRepository.save(eleve);

        syncStudentClassEnrollment(savedEleve, request.className());
        return toStudentDto(savedEleve, inscriptionRepository.findAllByOrderByDateInscriptionDescIdDesc());
    }

    @Transactional
    public StudentDto updateStudent(Long id, StudentRequest request) {
        Eleve eleve = eleveRepository.findById(id)
            .orElseThrow(() -> new ApiException(HttpStatus.NOT_FOUND, "Élève introuvable."));

        String matricule = request.matricule().trim();
        if (!eleve.getMatricule().equalsIgnoreCase(matricule)
            && eleveRepository.existsByMatriculeIgnoreCase(matricule)) {
            throw new ApiException(HttpStatus.CONFLICT, "Ce matricule élève est déjà utilisé.");
        }

        String[] parts = splitFullName(request.fullName());
        eleve.setMatricule(matricule);
        eleve.setPrenom(parts[0]);
        eleve.setNom(parts[1]);
        eleve.setDateNaissance(DateHelper.parseDate(request.birthDate(), "date de naissance"));
        eleve.setTelephone(request.guardianPhone());
        if (request.address() != null) {
            eleve.setAdresse(request.address());
        }

        if (request.email() != null && !request.email().isBlank()) {
            Utilisateur account = eleve.getUtilisateur();
            String newEmail = request.email().trim().toLowerCase();
            if (!account.getEmail().equalsIgnoreCase(newEmail)) {
                if (utilisateurRepository.existsByEmailIgnoreCase(newEmail)) {
                    throw new ApiException(HttpStatus.CONFLICT, "Cet email est déjà utilisé.");
                }
                account.setEmail(newEmail);
                utilisateurRepository.save(account);
            }
        }

        Eleve saved = eleveRepository.save(eleve);
        syncStudentClassEnrollment(saved, request.className());
        return toStudentDto(saved, inscriptionRepository.findAllByOrderByDateInscriptionDescIdDesc());
    }

    @Transactional
    public void deleteStudent(Long id) {
        Eleve eleve = eleveRepository.findById(id)
            .orElseThrow(() -> new ApiException(HttpStatus.NOT_FOUND, "Élève introuvable."));
        Utilisateur account = eleve.getUtilisateur();
        eleveRepository.delete(eleve);
        if (account != null) {
            utilisateurRepository.delete(account);
        }
    }

    // ==================== ENSEIGNANT ====================

    @Transactional(readOnly = true)
    public List<TeacherDto> listTeachers() {
        return enseignantRepository.findAll().stream()
            .map(this::toTeacherDto)
            .toList();
    }

    @Transactional
    public TeacherDto createTeacher(TeacherRequest request) {
        if (enseignantRepository.existsByMatriculeIgnoreCase(request.code().trim())) {
            throw new ApiException(HttpStatus.CONFLICT, "Ce code enseignant existe déjà.");
        }

        String[] parts = splitFullName(request.fullName());
        String email = resolveEmail(request.email(), parts[0], parts[1], "lycee.fr");
        if (utilisateurRepository.existsByEmailIgnoreCase(email)) {
            email = request.code().trim().toLowerCase() + "@lycee.fr";
        }

        Utilisateur account = new Utilisateur();
        account.setEmail(email);
        account.setPasswordHash(passwordEncoder.encode("Enseignant2026!"));
        account.setRole("ENSEIGNANT");
        account.setActif("O");
        Utilisateur savedAccount = utilisateurRepository.save(account);

        Enseignant teacher = new Enseignant();
        teacher.setUtilisateur(savedAccount);
        teacher.setMatricule(request.code().trim());
        teacher.setPrenom(parts[0]);
        teacher.setNom(parts[1]);
        teacher.setSpecialite(request.specialty());
        teacher.setTelephone(request.phone());
        teacher.setDateEmbauche(LocalDate.now());
        return toTeacherDto(enseignantRepository.save(teacher));
    }

    @Transactional
    public TeacherDto updateTeacher(Long id, TeacherRequest request) {
        Enseignant teacher = enseignantRepository.findById(id)
            .orElseThrow(() -> new ApiException(HttpStatus.NOT_FOUND, "Enseignant introuvable."));

        String code = request.code().trim();
        if (!teacher.getMatricule().equalsIgnoreCase(code)
            && enseignantRepository.existsByMatriculeIgnoreCase(code)) {
            throw new ApiException(HttpStatus.CONFLICT, "Ce code enseignant est déjà utilisé.");
        }

        String[] parts = splitFullName(request.fullName());
        teacher.setMatricule(code);
        teacher.setPrenom(parts[0]);
        teacher.setNom(parts[1]);
        teacher.setSpecialite(request.specialty());
        if (request.phone() != null) {
            teacher.setTelephone(request.phone());
        }
        return toTeacherDto(enseignantRepository.save(teacher));
    }

    @Transactional
    public void deleteTeacher(Long id) {
        Enseignant teacher = enseignantRepository.findById(id)
            .orElseThrow(() -> new ApiException(HttpStatus.NOT_FOUND, "Enseignant introuvable."));
        Utilisateur account = teacher.getUtilisateur();
        enseignantRepository.delete(teacher);
        if (account != null) {
            utilisateurRepository.delete(account);
        }
    }

    // ==================== HELPERS ====================

    /**
     * Business rule: ELEVE accounts must have an ELEVE profile,
     * ENSEIGNANT accounts must have an ENSEIGNANT profile,
     * ADMIN accounts must have neither.
     */
    private void ensureRoleProfileConsistency(
        Utilisateur user,
        String fullName,
        String matriculeHint,
        String specialty
    ) {
        String[] parts = splitFullName(fullName);
        if ("ELEVE".equals(user.getRole())) {
            enseignantRepository.findByUtilisateurId(user.getId()).ifPresent(enseignantRepository::delete);
            Eleve eleve = eleveRepository.findByUtilisateurId(user.getId()).orElseGet(Eleve::new);
            eleve.setUtilisateur(user);
            if (eleve.getMatricule() == null) {
                eleve.setMatricule(matriculeHint != null ? matriculeHint : generateCode("EL"));
            }
            eleve.setPrenom(parts[0]);
            eleve.setNom(parts[1]);
            eleveRepository.save(eleve);
        } else if ("ENSEIGNANT".equals(user.getRole())) {
            eleveRepository.findByUtilisateurId(user.getId()).ifPresent(eleveRepository::delete);
            Enseignant teacher = enseignantRepository.findByUtilisateurId(user.getId())
                .orElseGet(Enseignant::new);
            teacher.setUtilisateur(user);
            if (teacher.getMatricule() == null) {
                teacher.setMatricule(matriculeHint != null ? matriculeHint : generateCode("ENS"));
            }
            teacher.setPrenom(parts[0]);
            teacher.setNom(parts[1]);
            if (specialty != null) {
                teacher.setSpecialite(specialty);
            }
            enseignantRepository.save(teacher);
        } else if ("ADMIN".equals(user.getRole())) {
            eleveRepository.findByUtilisateurId(user.getId()).ifPresent(eleveRepository::delete);
            enseignantRepository.findByUtilisateurId(user.getId()).ifPresent(enseignantRepository::delete);
        }
    }

    private void syncStudentClassEnrollment(Eleve eleve, String className) {
        if (className == null || className.isBlank()) {
            return;
        }
        AnneeScolaire activeYear = anneeScolaireRepository.findFirstByActifOrderByDateDebutDesc("O")
            .orElse(null);
        if (activeYear == null) {
            return;
        }
        Classe targetClass = classeRepository.findByAnneeScolaireId(activeYear.getId()).stream()
            .filter(c -> c.getNom().equalsIgnoreCase(className.trim()))
            .findFirst()
            .orElse(null);
        if (targetClass == null) {
            return;
        }

        boolean hasActive = inscriptionRepository.existsByEleveIdAndAnneeScolaireIdAndStatut(
            eleve.getId(), activeYear.getId(), "ACTIVE"
        );
        if (!hasActive) {
            Inscription ins = new Inscription();
            ins.setEleve(eleve);
            ins.setClasse(targetClass);
            ins.setAnneeScolaire(activeYear);
            ins.setStatut("ACTIVE");
            ins.setDateInscription(LocalDate.now());
            inscriptionRepository.save(ins);
        }
    }

    private UserDto toUserDto(Utilisateur user) {
        String fullName = resolveUserDisplayName(user);
        String status = user.isActif() ? "Actif" : "En attente";
        String lastLogin = DateHelper.formatDateTimeFr(
            user.getDateModification() != null ? user.getDateModification() : user.getDateCreation()
        );
        return new UserDto(
            String.valueOf(user.getId()),
            fullName,
            user.getEmail(),
            user.getRole(),
            status,
            lastLogin
        );
    }

    private String resolveUserDisplayName(Utilisateur user) {
        if ("ELEVE".equals(user.getRole())) {
            Eleve e = eleveRepository.findByUtilisateurId(user.getId()).orElse(null);
            if (e != null) return e.getPrenom() + " " + e.getNom();
        } else if ("ENSEIGNANT".equals(user.getRole())) {
            Enseignant t = enseignantRepository.findByUtilisateurId(user.getId()).orElse(null);
            if (t != null) return t.getPrenom() + " " + t.getNom();
        }
        String local = user.getEmail().split("@")[0];
        String[] parts = local.split("[._-]+");
        if (parts.length >= 2) {
            return capitalize(parts[0]) + " " + capitalize(parts[1]);
        }
        return capitalize(local);
    }

    private StudentDto toStudentDto(Eleve eleve, List<Inscription> enrollments) {
        Inscription active = enrollments.stream()
            .filter(i -> i.getEleve().getId().equals(eleve.getId()) && "ACTIVE".equals(i.getStatut()))
            .findFirst()
            .orElse(null);

        String className = active != null ? active.getClasse().getNom() : "Non affecté";
        String level = active != null ? active.getClasse().getNiveau().getNom() : "—";
        String status = active != null ? "Inscrit" : "Dossier incomplet";

        return new StudentDto(
            String.valueOf(eleve.getId()),
            eleve.getUtilisateur() != null ? String.valueOf(eleve.getUtilisateur().getId()) : null,
            eleve.getMatricule(),
            eleve.getPrenom() + " " + eleve.getNom(),
            className,
            level,
            DateHelper.formatDateFr(eleve.getDateNaissance()),
            status,
            eleve.getUtilisateur() != null ? eleve.getUtilisateur().getEmail() : null,
            eleve.getTelephone(),
            eleve.getAdresse()
        );
    }

    private TeacherDto toTeacherDto(Enseignant teacher) {
        return new TeacherDto(
            String.valueOf(teacher.getId()),
            teacher.getUtilisateur() != null ? String.valueOf(teacher.getUtilisateur().getId()) : null,
            teacher.getMatricule(),
            teacher.getPrenom() + " " + teacher.getNom(),
            teacher.getSpecialite() != null ? teacher.getSpecialite() : "Général",
            18,
            "Titulaire",
            teacher.getUtilisateur() != null ? teacher.getUtilisateur().getEmail() : null,
            teacher.getTelephone()
        );
    }

    private String statusToActif(String status) {
        if (status == null) return "O";
        String normalized = status.trim().toLowerCase();
        return ("en attente".equals(normalized) || "suspendu".equals(normalized) || "n".equals(normalized))
            ? "N"
            : "O";
    }

    private String[] splitFullName(String fullName) {
        String cleaned = fullName == null ? "" : fullName.trim().replaceAll("\\s+", " ");
        int idx = cleaned.indexOf(' ');
        if (idx <= 0) {
            return new String[] { cleaned.isEmpty() ? "Utilisateur" : cleaned, "EduGestion" };
        }
        return new String[] { cleaned.substring(0, idx), cleaned.substring(idx + 1) };
    }

    private String resolveEmail(String provided, String firstName, String lastName, String domain) {
        if (provided != null && !provided.isBlank()) {
            return provided.trim().toLowerCase();
        }
        String f = firstName.toLowerCase().replaceAll("[^a-z0-9]", "");
        String l = lastName.toLowerCase().replaceAll("[^a-z0-9]", "");
        return f + "." + l + "@" + domain;
    }

    private String generateCode(String prefix) {
        return prefix + "-2026-" + UUID.randomUUID().toString().substring(0, 6).toUpperCase();
    }

    private String capitalize(String word) {
        if (word == null || word.isEmpty()) return "";
        return Character.toUpperCase(word.charAt(0)) + word.substring(1).toLowerCase();
    }
}
