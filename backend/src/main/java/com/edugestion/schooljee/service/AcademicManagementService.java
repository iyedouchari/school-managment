package com.edugestion.schooljee.service;

import com.edugestion.schooljee.config.ApiException;
import com.edugestion.schooljee.dto.academic.*;
import com.edugestion.schooljee.entity.*;
import com.edugestion.schooljee.repository.*;
import com.edugestion.schooljee.util.DateHelper;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import java.time.LocalDate;
import java.util.List;

@Service
public class AcademicManagementService {

    private final AnneeScolaireRepository anneeRepository;
    private final PeriodeRepository periodeRepository;
    private final NiveauRepository niveauRepository;
    private final FiliereRepository filiereRepository;
    private final ClasseRepository classeRepository;
    private final MatiereRepository matiereRepository;
    private final SalleRepository salleRepository;
    private final InscriptionRepository inscriptionRepository;
    private final AffectationRepository affectationRepository;

    public AcademicManagementService(
        AnneeScolaireRepository anneeRepository,
        PeriodeRepository periodeRepository,
        NiveauRepository niveauRepository,
        FiliereRepository filiereRepository,
        ClasseRepository classeRepository,
        MatiereRepository matiereRepository,
        SalleRepository salleRepository,
        InscriptionRepository inscriptionRepository,
        AffectationRepository affectationRepository
    ) {
        this.anneeRepository = anneeRepository;
        this.periodeRepository = periodeRepository;
        this.niveauRepository = niveauRepository;
        this.filiereRepository = filiereRepository;
        this.classeRepository = classeRepository;
        this.matiereRepository = matiereRepository;
        this.salleRepository = salleRepository;
        this.inscriptionRepository = inscriptionRepository;
        this.affectationRepository = affectationRepository;
    }

    // ==================== ANNEES SCOLAIRES ====================

    @Transactional(readOnly = true)
    public List<SchoolYearDto> listSchoolYears() {
        return anneeRepository.findAll().stream()
            .map(this::toSchoolYearDto)
            .toList();
    }

    @Transactional
    public SchoolYearDto createSchoolYear(SchoolYearRequest request) {
        if (anneeRepository.existsByLibelleIgnoreCase(request.label().trim())) {
            throw new ApiException(HttpStatus.CONFLICT, "Cette année scolaire existe déjà.");
        }
        LocalDate start = DateHelper.parseDate(request.startDate(), "date de début");
        LocalDate end = DateHelper.parseDate(request.endDate(), "date de fin");
        if (start == null || end == null || !end.isAfter(start)) {
            throw new ApiException(HttpStatus.BAD_REQUEST, "La date de fin doit être postérieure à la date de début.");
        }

        if (request.isCurrent()) {
            deactivateAllSchoolYears();
        }

        AnneeScolaire year = new AnneeScolaire();
        year.setLibelle(request.label().trim());
        year.setDateDebut(start);
        year.setDateFin(end);
        year.setActif(request.isCurrent() ? "O" : "N");
        return toSchoolYearDto(anneeRepository.save(year));
    }

    @Transactional
    public SchoolYearDto activateSchoolYear(Long id) {
        AnneeScolaire target = anneeRepository.findById(id)
            .orElseThrow(() -> new ApiException(HttpStatus.NOT_FOUND, "Année scolaire introuvable."));
        deactivateAllSchoolYears();
        target.setActif("O");
        return toSchoolYearDto(anneeRepository.save(target));
    }

    // ==================== PERIODES ====================

    @Transactional(readOnly = true)
    public List<PeriodDto> listPeriods(Long schoolYearId) {
        List<Periode> items = schoolYearId != null
            ? periodeRepository.findByAnneeScolaireIdOrderByDateDebutAsc(schoolYearId)
            : periodeRepository.findAll();
        return items.stream().map(this::toPeriodDto).toList();
    }

    @Transactional
    public PeriodDto createPeriod(PeriodRequest request) {
        AnneeScolaire year = resolveSchoolYear(request.schoolYearId());
        if (periodeRepository.existsByAnneeScolaireIdAndNomIgnoreCase(year.getId(), request.label().trim())) {
            throw new ApiException(HttpStatus.CONFLICT, "Cette période existe déjà pour cette année scolaire.");
        }
        LocalDate start = DateHelper.parseDate(request.startDate(), "date de début");
        LocalDate end = DateHelper.parseDate(request.endDate(), "date de fin");
        if (start == null || end == null || !end.isAfter(start)) {
            throw new ApiException(HttpStatus.BAD_REQUEST, "La date de fin doit être postérieure à la date de début.");
        }

        Periode periode = new Periode();
        periode.setAnneeScolaire(year);
        periode.setNom(request.label().trim());
        periode.setDateDebut(start);
        periode.setDateFin(end);
        return toPeriodDto(periodeRepository.save(periode));
    }

    // ==================== NIVEAUX ====================

    @Transactional(readOnly = true)
    public List<LevelDto> listLevels() {
        return niveauRepository.findAll().stream()
            .map(this::toLevelDto)
            .toList();
    }

    @Transactional
    public LevelDto createLevel(LevelRequest request) {
        if (niveauRepository.existsByNomIgnoreCase(request.name().trim())) {
            throw new ApiException(HttpStatus.CONFLICT, "Ce niveau existe déjà.");
        }
        Niveau niveau = new Niveau();
        niveau.setNom(request.name().trim());
        return toLevelDto(niveauRepository.save(niveau));
    }

    @Transactional
    public LevelDto updateLevel(Long id, LevelRequest request) {
        Niveau niveau = niveauRepository.findById(id)
            .orElseThrow(() -> new ApiException(HttpStatus.NOT_FOUND, "Niveau introuvable."));
        String name = request.name().trim();
        if (!niveau.getNom().equalsIgnoreCase(name) && niveauRepository.existsByNomIgnoreCase(name)) {
            throw new ApiException(HttpStatus.CONFLICT, "Ce niveau existe déjà.");
        }
        niveau.setNom(name);
        return toLevelDto(niveauRepository.save(niveau));
    }

    @Transactional
    public void deleteLevel(Long id) {
        Niveau niveau = niveauRepository.findById(id)
            .orElseThrow(() -> new ApiException(HttpStatus.NOT_FOUND, "Niveau introuvable."));
        niveauRepository.delete(niveau);
    }

    // ==================== FILIERES ====================

    @Transactional(readOnly = true)
    public List<TrackDto> listTracks() {
        return filiereRepository.findAll().stream()
            .map(this::toTrackDto)
            .toList();
    }

    @Transactional
    public TrackDto createTrack(TrackRequest request) {
        if (filiereRepository.existsByNomIgnoreCase(request.name().trim())) {
            throw new ApiException(HttpStatus.CONFLICT, "Cette filière existe déjà.");
        }
        Filiere filiere = new Filiere();
        filiere.setNom(request.name().trim());
        filiere.setDescription(request.description());
        return toTrackDto(filiereRepository.save(filiere));
    }

    @Transactional
    public TrackDto updateTrack(Long id, TrackRequest request) {
        Filiere filiere = filiereRepository.findById(id)
            .orElseThrow(() -> new ApiException(HttpStatus.NOT_FOUND, "Filière introuvable."));
        String name = request.name().trim();
        if (!filiere.getNom().equalsIgnoreCase(name) && filiereRepository.existsByNomIgnoreCase(name)) {
            throw new ApiException(HttpStatus.CONFLICT, "Cette filière existe déjà.");
        }
        filiere.setNom(name);
        filiere.setDescription(request.description());
        return toTrackDto(filiereRepository.save(filiere));
    }

    @Transactional
    public void deleteTrack(Long id) {
        Filiere filiere = filiereRepository.findById(id)
            .orElseThrow(() -> new ApiException(HttpStatus.NOT_FOUND, "Filière introuvable."));
        filiereRepository.delete(filiere);
    }

    // ==================== CLASSES ====================

    @Transactional(readOnly = true)
    public List<ClassDto> listClasses() {
        return classeRepository.findAll().stream()
            .map(this::toClassDto)
            .toList();
    }

    @Transactional
    public ClassDto createClass(ClassRequest request) {
        AnneeScolaire year = resolveSchoolYear(request.schoolYearId());
        if (classeRepository.existsByAnneeScolaireIdAndNomIgnoreCase(year.getId(), request.name().trim())) {
            throw new ApiException(HttpStatus.CONFLICT, "Cette classe existe déjà pour cette année scolaire.");
        }

        Niveau niveau = niveauRepository.findByNomIgnoreCase(request.level().trim())
            .orElseThrow(() -> new ApiException(HttpStatus.BAD_REQUEST, "Niveau introuvable : " + request.level()));

        Filiere filiere = (request.track() != null && !request.track().isBlank())
            ? filiereRepository.findByNomIgnoreCase(request.track().trim()).orElse(null)
            : null;

        Classe classe = new Classe();
        classe.setAnneeScolaire(year);
        classe.setNiveau(niveau);
        classe.setFiliere(filiere);
        classe.setNom(request.name().trim());
        classe.setCapacite(request.capacity());
        return toClassDto(classeRepository.save(classe));
    }

    @Transactional
    public ClassDto updateClass(Long id, ClassRequest request) {
        Classe classe = classeRepository.findById(id)
            .orElseThrow(() -> new ApiException(HttpStatus.NOT_FOUND, "Classe introuvable."));

        AnneeScolaire year = request.schoolYearId() != null
            ? resolveSchoolYear(request.schoolYearId())
            : classe.getAnneeScolaire();

        if (!classe.getNom().equalsIgnoreCase(request.name().trim())
            && classeRepository.existsByAnneeScolaireIdAndNomIgnoreCase(year.getId(), request.name().trim())) {
            throw new ApiException(HttpStatus.CONFLICT, "Cette classe existe déjà pour cette année scolaire.");
        }

        Niveau niveau = niveauRepository.findByNomIgnoreCase(request.level().trim())
            .orElseThrow(() -> new ApiException(HttpStatus.BAD_REQUEST, "Niveau introuvable : " + request.level()));

        Filiere filiere = (request.track() != null && !request.track().isBlank())
            ? filiereRepository.findByNomIgnoreCase(request.track().trim()).orElse(null)
            : null;

        classe.setAnneeScolaire(year);
        classe.setNiveau(niveau);
        classe.setFiliere(filiere);
        classe.setNom(request.name().trim());
        classe.setCapacite(request.capacity());
        return toClassDto(classeRepository.save(classe));
    }

    @Transactional
    public void deleteClass(Long id) {
        Classe classe = classeRepository.findById(id)
            .orElseThrow(() -> new ApiException(HttpStatus.NOT_FOUND, "Classe introuvable."));
        classeRepository.delete(classe);
    }

    // ==================== MATIERES ====================

    @Transactional(readOnly = true)
    public List<SubjectDto> listSubjects() {
        return matiereRepository.findAll().stream()
            .map(this::toSubjectDto)
            .toList();
    }

    @Transactional
    public SubjectDto createSubject(SubjectRequest request) {
        String code = request.code().trim().toUpperCase();
        String name = request.name().trim();
        if (matiereRepository.existsByCodeIgnoreCase(code)) {
            throw new ApiException(HttpStatus.CONFLICT, "Ce code matière existe déjà.");
        }
        if (matiereRepository.existsByNomIgnoreCase(name)) {
            throw new ApiException(HttpStatus.CONFLICT, "Ce nom de matière existe déjà.");
        }
        Matiere matiere = new Matiere();
        matiere.setCode(code);
        matiere.setNom(name);
        matiere.setDescription(request.description());
        return toSubjectDto(matiereRepository.save(matiere));
    }

    @Transactional
    public SubjectDto updateSubject(Long id, SubjectRequest request) {
        Matiere matiere = matiereRepository.findById(id)
            .orElseThrow(() -> new ApiException(HttpStatus.NOT_FOUND, "Matière introuvable."));
        String code = request.code().trim().toUpperCase();
        String name = request.name().trim();
        if (!matiere.getCode().equalsIgnoreCase(code) && matiereRepository.existsByCodeIgnoreCase(code)) {
            throw new ApiException(HttpStatus.CONFLICT, "Ce code matière existe déjà.");
        }
        if (!matiere.getNom().equalsIgnoreCase(name) && matiereRepository.existsByNomIgnoreCase(name)) {
            throw new ApiException(HttpStatus.CONFLICT, "Ce nom de matière existe déjà.");
        }
        matiere.setCode(code);
        matiere.setNom(name);
        matiere.setDescription(request.description());
        return toSubjectDto(matiereRepository.save(matiere));
    }

    @Transactional
    public void deleteSubject(Long id) {
        Matiere matiere = matiereRepository.findById(id)
            .orElseThrow(() -> new ApiException(HttpStatus.NOT_FOUND, "Matière introuvable."));
        matiereRepository.delete(matiere);
    }

    // ==================== SALLES ====================

    @Transactional(readOnly = true)
    public List<RoomDto> listRooms() {
        return salleRepository.findAll().stream()
            .map(this::toRoomDto)
            .toList();
    }

    @Transactional
    public RoomDto createRoom(RoomRequest request) {
        String code = request.code().trim().toUpperCase();
        if (salleRepository.existsByNumeroIgnoreCase(code)) {
            throw new ApiException(HttpStatus.CONFLICT, "Une salle avec ce numéro existe déjà.");
        }
        Salle salle = new Salle();
        salle.setNumero(code);
        salle.setCapacite(request.capacity());
        salle.setTypeSalle(request.type());
        return toRoomDto(salleRepository.save(salle));
    }

    @Transactional
    public RoomDto updateRoom(Long id, RoomRequest request) {
        Salle salle = salleRepository.findById(id)
            .orElseThrow(() -> new ApiException(HttpStatus.NOT_FOUND, "Salle introuvable."));
        String code = request.code().trim().toUpperCase();
        if (!salle.getNumero().equalsIgnoreCase(code) && salleRepository.existsByNumeroIgnoreCase(code)) {
            throw new ApiException(HttpStatus.CONFLICT, "Une salle avec ce numéro existe déjà.");
        }
        salle.setNumero(code);
        salle.setCapacite(request.capacity());
        salle.setTypeSalle(request.type());
        return toRoomDto(salleRepository.save(salle));
    }

    @Transactional
    public void deleteRoom(Long id) {
        Salle salle = salleRepository.findById(id)
            .orElseThrow(() -> new ApiException(HttpStatus.NOT_FOUND, "Salle introuvable."));
        salleRepository.delete(salle);
    }

    // ==================== MAPPERS & HELPERS ====================

    private void deactivateAllSchoolYears() {
        anneeRepository.findAll().forEach(y -> {
            if ("O".equalsIgnoreCase(y.getActif())) {
                y.setActif("N");
                anneeRepository.save(y);
            }
        });
    }

    public AnneeScolaire resolveSchoolYear(Long schoolYearId) {
        if (schoolYearId != null) {
            return anneeRepository.findById(schoolYearId)
                .orElseThrow(() -> new ApiException(HttpStatus.NOT_FOUND, "Année scolaire introuvable."));
        }
        return anneeRepository.findFirstByActifOrderByDateDebutDesc("O")
            .orElseGet(() -> anneeRepository.findAll().stream().findFirst()
                .orElseThrow(() -> new ApiException(
                    HttpStatus.BAD_REQUEST,
                    "Aucune année scolaire trouvée en base de données."
                )));
    }

    private SchoolYearDto toSchoolYearDto(AnneeScolaire y) {
        String status = y.isActif() ? "En cours" : "Clôturée";
        return new SchoolYearDto(
            String.valueOf(y.getId()),
            y.getLibelle(),
            DateHelper.formatDateFr(y.getDateDebut()),
            DateHelper.formatDateFr(y.getDateFin()),
            status,
            y.isActif()
        );
    }

    private PeriodDto toPeriodDto(Periode p) {
        LocalDate today = LocalDate.now();
        boolean isCurrent = !today.isBefore(p.getDateDebut()) && !today.isAfter(p.getDateFin());
        String status = isCurrent ? "En cours" : (today.isBefore(p.getDateDebut()) ? "À venir" : "Clôturée");
        return new PeriodDto(
            String.valueOf(p.getId()),
            p.getNom().length() >= 2 ? p.getNom().substring(0, 2).toUpperCase() : p.getNom(),
            p.getNom(),
            String.valueOf(p.getAnneeScolaire().getId()),
            DateHelper.formatDateFr(p.getDateDebut()),
            DateHelper.formatDateFr(p.getDateFin()),
            status,
            isCurrent
        );
    }

    private LevelDto toLevelDto(Niveau n) {
        long classCount = classeRepository.countByNiveauId(n.getId());
        long studentCount = inscriptionRepository.countByClasseNiveauIdAndStatut(n.getId(), "ACTIVE");
        return new LevelDto(
            String.valueOf(n.getId()),
            String.format("NIV-%02d", n.getId()),
            n.getNom(),
            "Cycle " + n.getNom(),
            classCount,
            studentCount,
            "Actif"
        );
    }

    private TrackDto toTrackDto(Filiere f) {
        long classCount = classeRepository.countByFiliereId(f.getId());
        List<String> levels = classeRepository.findAll().stream()
            .filter(c -> c.getFiliere() != null && c.getFiliere().getId().equals(f.getId()))
            .map(c -> c.getNiveau().getNom())
            .distinct()
            .toList();
        return new TrackDto(
            String.valueOf(f.getId()),
            String.format("FIL-%02d", f.getId()),
            f.getNom(),
            f.getDescription(),
            levels.isEmpty() ? List.of("Première", "Terminale") : levels,
            classCount,
            "Active"
        );
    }

    private ClassDto toClassDto(Classe c) {
        long enrolled = inscriptionRepository.countByClasseIdAndStatut(c.getId(), "ACTIVE");
        String homeroom = affectationRepository.findByClasseId(c.getId()).stream()
            .findFirst()
            .map(a -> a.getEnseignant().getPrenom() + " " + a.getEnseignant().getNom())
            .orElse("À attribuer");
        return new ClassDto(
            String.valueOf(c.getId()),
            c.getNom(),
            String.valueOf(c.getAnneeScolaire().getId()),
            c.getAnneeScolaire().getLibelle(),
            c.getNiveau().getNom(),
            c.getFiliere() != null ? c.getFiliere().getNom() : "Tronc commun",
            enrolled,
            c.getCapacite() != null ? c.getCapacite() : 32,
            homeroom
        );
    }

    private SubjectDto toSubjectDto(Matiere m) {
        long teachers = affectationRepository.findAll().stream()
            .filter(a -> a.getMatiere().getId().equals(m.getId()))
            .map(a -> a.getEnseignant().getId())
            .distinct()
            .count();
        return new SubjectDto(
            String.valueOf(m.getId()),
            m.getCode(),
            m.getNom(),
            m.getDescription(),
            3,
            3,
            teachers
        );
    }

    private RoomDto toRoomDto(Salle s) {
        String type = s.getTypeSalle() != null ? s.getTypeSalle() : "Salle de cours";
        String unit = type.toLowerCase().contains("info") ? "postes" : "places";
        return new RoomDto(
            String.valueOf(s.getId()),
            s.getNumero(),
            "Campus Lycée",
            type,
            s.getCapacite(),
            unit,
            "Disponible"
        );
    }
}
