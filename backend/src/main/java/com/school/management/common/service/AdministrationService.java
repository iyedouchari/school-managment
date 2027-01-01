package com.school.management.common.service;

import com.school.management.anneescolaire.entity.Annee;
import com.school.management.anneescolaire.dto.AnneeDto;
import com.school.management.anneescolaire.service.AnneeService;
import com.school.management.periode.entity.Periode;
import com.school.management.periode.dto.PeriodeDto;
import com.school.management.periode.service.PeriodeService;
import com.school.management.niveau.entity.Niveau;
import com.school.management.niveau.dto.NiveauDto;
import com.school.management.niveau.service.NiveauService;
import com.school.management.filiere.entity.Filiere;
import com.school.management.filiere.dto.FiliereDto;
import com.school.management.filiere.service.FiliereService;
import com.school.management.classe.entity.Classe;
import com.school.management.classe.dto.ClasseDto;
import com.school.management.classe.service.ClasseService;
import com.school.management.matiere.entity.Matiere;
import com.school.management.matiere.dto.MatiereDto;
import com.school.management.matiere.service.MatiereService;
import com.school.management.salle.entity.Salle;
import com.school.management.salle.dto.SalleDto;
import com.school.management.salle.service.SalleService;
import com.school.management.eleve.entity.Eleve;
import com.school.management.eleve.dto.EleveDto;
import com.school.management.eleve.service.EleveService;
import com.school.management.enseignant.entity.Enseignant;
import com.school.management.enseignant.dto.EnseignantDto;
import com.school.management.enseignant.service.EnseignantService;
import com.school.management.inscription.entity.Inscription;
import com.school.management.inscription.dto.InscriptionDto;
import com.school.management.inscription.service.InscriptionService;
import com.school.management.affectation.entity.Affectation;
import com.school.management.affectation.dto.AffectationDto;
import com.school.management.affectation.service.AffectationService;
import com.school.management.emploidutemps.entity.Seance;
import com.school.management.emploidutemps.dto.SeanceDto;
import com.school.management.emploidutemps.service.SeanceService;
import com.school.management.utilisateur.entity.Utilisateur;
import com.school.management.utilisateur.dto.UtilisateurDto;
import com.school.management.utilisateur.service.UtilisateurService;

import com.school.management.auth.service.AuthService;
import com.school.management.auth.dto.Credentials;
import com.school.management.auth.controller.AccountController;
import com.school.management.common.repository.Catalog;
import com.school.management.common.entity.Row;
import com.fasterxml.jackson.databind.JsonNode;
import jakarta.validation.Validator;
import java.util.*;
import java.time.*;
import java.time.format.*;
import java.util.function.*;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;
import static com.school.management.common.validation.Rules.*;

/** Boundary for the original English requests. The academic services own all business writes. */
@Service
@Transactional
public class AdministrationService {
    private final Catalog db;
    private final Validator validator;
    private final AuthService accounts;
    private final AnneeService annees;
    private final PeriodeService periodes;
    private final NiveauService niveaux;
    private final FiliereService filieres;
    private final ClasseService classes;
    private final MatiereService matieres;
    private final SalleService salles;
    private final EleveService eleves;
    private final EnseignantService enseignants;
    private final InscriptionService inscriptions;
    private final AffectationService affectations;
    private final SeanceService seances;
    private final UtilisateurService utilisateurs;
    public AdministrationService(Catalog db,Validator validator,AuthService accounts,
        AnneeService annees,
        PeriodeService periodes,
        NiveauService niveaux,
        FiliereService filieres,
        ClasseService classes,
        MatiereService matieres,
        SalleService salles,
        EleveService eleves,
        EnseignantService enseignants,
        InscriptionService inscriptions,
        AffectationService affectations,
        SeanceService seances,
        UtilisateurService utilisateurs){
        this.db=db;
        this.validator=validator;
        this.accounts=accounts;
        this.annees=annees;
        this.periodes=periodes;
        this.niveaux=niveaux;
        this.filieres=filieres;
        this.classes=classes;
        this.matieres=matieres;
        this.salles=salles;
        this.eleves=eleves;
        this.enseignants=enseignants;
        this.inscriptions=inscriptions;
        this.affectations=affectations;
        this.seances=seances;
        this.utilisateurs=utilisateurs;
    }

    private static final DateTimeFormatter DMY=DateTimeFormatter.ofPattern("dd/MM/uuuu").withResolverStyle(ResolverStyle.STRICT);
    private static final Map<String,Class<? extends Row>> types=Map.ofEntries(
        Map.entry("school-years",Annee.class),
        Map.entry("periods",Periode.class),
        Map.entry("levels",Niveau.class),
        Map.entry("tracks",Filiere.class),
        Map.entry("classes",Classe.class),
        Map.entry("subjects",Matiere.class),
        Map.entry("rooms",Salle.class),
        Map.entry("students",Eleve.class),
        Map.entry("teachers",Enseignant.class),
        Map.entry("enrollments",Inscription.class),
        Map.entry("assignments",Affectation.class),
        Map.entry("timetable",Seance.class),
        Map.entry("users",Utilisateur.class)
    );

    private static String text(JsonNode body,String key){
        String value=body.path(key).asText("").strip();
        return value.isBlank()?null:value;
    }

    private static String required(JsonNode body,String key){
        var v=text(body,key);
        require(v!=null);
        return v;
    }

    private static Long id(JsonNode body,String key){
        String value=text(body,key);
        if(value==null) return null;
        require(value.matches("[1-9][0-9]{0,18}"));
        try { return Long.valueOf(value); }
        catch(NumberFormatException ex){ throw new ResponseStatusException(HttpStatus.BAD_REQUEST); }
    }

    private static LocalDate date(String value){
        if(value==null) return null;
        return value.contains("/")?LocalDate.parse(value,DMY):LocalDate.parse(value);
    }

    private static <T> T one(List<T> records,Predicate<T> predicate){
        var matches=records.stream().filter(predicate).limit(2).toList();
        if(matches.size()!=1) throw new ResponseStatusException(matches.isEmpty()?HttpStatus.BAD_REQUEST:HttpStatus.CONFLICT);
        return matches.get(0);
    }

    private static String full(String first,String last){return first+" "+last;}

    private Annee year(JsonNode body){
        var key=id(body,"schoolYearId");
        return key==null ? one(db.all(Annee.class),a->Boolean.TRUE.equals(a.actif)) : db.get(Annee.class,key);
    }

    private Classe group(JsonNode body,String name){
        var key=id(body,"classId");
        if(key!=null) return db.get(Classe.class,key);
        var y=year(body);
        return one(db.all(Classe.class),c->c.annee.equals(y.id) && c.nom.equalsIgnoreCase(required(body,name)));
    }

    private Utilisateur account(JsonNode body,String role,String[] name){
        var address=text(body,"email");
        var generated=UUID.randomUUID().toString();
        var credentials=new Credentials(address==null?generated+"@school.invalid":address,generated);
        require(validator.validate(credentials).isEmpty());
        var found=db.all(Utilisateur.class).stream().filter(u->u.email.equalsIgnoreCase(credentials.email())).findFirst();
        if(found.isPresent()){
            if(!role.equals(found.get().role)) throw new ResponseStatusException(HttpStatus.CONFLICT);
            return found.get();
        }
        var u=accounts.create(credentials,role,false);
        u.etat="PREINSCRIT";
        u.prenom=name[0];
        u.nom=name[1];
        return u;
    }

    private void syncAccount(JsonNode body,Long uid,String[] name){
        if(uid==null) return;
        var user=db.get(Utilisateur.class,uid);
        String email=text(body,"email");
        if(email!=null){
            email=email.toLowerCase(Locale.ROOT);
            require(validator.validate(new Credentials(email,UUID.randomUUID().toString())).isEmpty());
            if(!email.equals(user.email)){
                require(!Set.of("EN_ATTENTE","REFUSE","PREINSCRIT").contains(user.statut()));
                require(db.all(Utilisateur.class).stream().noneMatch(other ->
                    !other.id.equals(user.id) && other.email.equalsIgnoreCase(text(body,"email").strip())));
                user.email=email;
                user.activationHash=null;
                user.activationExpiration=null;
                user.resetExpiration=null;
                user.resetHash=null;
                user.revision++;
            }
        }
        user.prenom=name[0];
        user.nom=name[1];
    }

    private static String[] split(String name){
        String[] parts=name.strip().split("\\s+",2);
        require(parts.length==2 && parts[0].length()<=100 && parts[1].length()<=100);
        return parts;
    }

    private <T extends Row,D> T persist(Utilisateur actor,Long id,CrudService<T,D> service,D dto,Class<T> type,Function<D,Long> identity){
        require(validator.validate(dto).isEmpty());
        var result=service.save(actor,id,dto);
        return db.get(type,identity.apply(result));
    }

    public Map<String,Object> save(Utilisateur actor,String key,Long id,JsonNode b){
        allow("ADMIN".equals(actor.role));
        db.lock();
        require(b!=null && b.isObject());
        if(id!=null) require(types.containsKey(key));
        if(id!=null && key.equals("users")){
            // Password changes go through the authenticated change/recovery flows.
            require(text(b,"password")==null);
        }
        Row row=switch(key){
            case "school-years" -> persist(actor,id,annees,new AnneeDto(id,required(b,"label"),
                date(required(b,"startDate")),date(required(b,"endDate")),false,b.path("isCurrent").asBoolean()),Annee.class,AnneeDto::id);
            case "periods" -> persist(actor,id,periodes,new PeriodeDto(id,year(b).id,required(b,"label"),
                date(required(b,"startDate")),date(required(b,"endDate")),false),Periode.class,PeriodeDto::id);
            case "levels" -> persist(actor,id,niveaux,new NiveauDto(id,required(b,"name")),Niveau.class,NiveauDto::id);
            case "tracks" -> persist(actor,id,filieres,new FiliereDto(id,required(b,"name"),text(b,"description")),Filiere.class,FiliereDto::id);
            case "subjects" -> persist(actor,id,matieres,new MatiereDto(id,required(b,"code"),required(b,"name"),text(b,"description")),Matiere.class,MatiereDto::id);
            case "rooms" -> persist(actor,id,salles,new SalleDto(id,required(b,"code"),b.path("capacity").asInt(),text(b,"type")),Salle.class,SalleDto::id);
            case "classes" -> {
                var level=one(db.all(Niveau.class),n->n.nom.equalsIgnoreCase(required(b,"level")));
                String track=text(b,"track");
                Long trackId=track==null?null:one(db.all(Filiere.class),f->f.nom.equalsIgnoreCase(track)).id;
                yield persist(actor,id,classes,new ClasseDto(id,year(b).id,level.id,trackId,required(b,"name"),
                    b.hasNonNull("capacity")?b.get("capacity").asInt():null),Classe.class,ClasseDto::id);
            }
            case "teachers" -> {
                var name=split(required(b,"fullName"));
                var uid=id==null?account(b,"ENSEIGNANT",name).id:db.get(Enseignant.class,id).utilisateur;
                if(id!=null) syncAccount(b,uid,name);
                yield persist(actor,id,enseignants,new EnseignantDto(id,uid,text(b,"code"),name[1],name[0],
                    text(b,"specialty"),text(b,"phone"),date(text(b,"hireDate"))),Enseignant.class,EnseignantDto::id);
            }
            case "students" -> {
                var pupil=student(actor,id,b,required(b,"fullName"));
                if(text(b,"className")!=null || id(b,"classId")!=null){
                    var c=group(b,"className");
                    if(db.all(Inscription.class).stream().noneMatch(i->i.eleve.equals(pupil.id)
                        && i.classe.equals(c.id) && "ACTIVE".equals(i.statut))){
                        persist(actor,null,inscriptions,new InscriptionDto(null,pupil.id,c.id,
                            db.get(Annee.class,c.annee).debut,"ACTIVE"),Inscription.class,InscriptionDto::id);
                    }
                }
                yield pupil;
            }
            case "enrollments" -> {
                var c=group(b,"requestedClass");
                var pupil=id(b,"studentId");
                if(pupil==null && id==null) pupil=student(actor,null,b,required(b,"studentName")).id;
                if(pupil==null) pupil=db.get(Inscription.class,id).eleve;
                var start=id==null?db.get(Annee.class,c.annee).debut:db.get(Inscription.class,id).entree;
                yield persist(actor,id,inscriptions,new InscriptionDto(id,pupil,c.id,start,status(text(b,"status"))),Inscription.class,InscriptionDto::id);
            }
            case "assignments" -> {
                var c=group(b,"className");
                var teacher=id(b,"teacherId");
                var subject=id(b,"subjectId");
                if(teacher==null) teacher=one(db.all(Enseignant.class),t->full(t.prenom,t.nom).equalsIgnoreCase(required(b,"teacherName"))).id;
                if(subject==null) subject=subject(b).id;
                yield persist(actor,id,affectations,new AffectationDto(id,teacher,c.id,
                    subject,weight(b)),Affectation.class,AffectationDto::id);
            }
            case "timetable" -> timetable(actor,id,b);
            case "users" -> {
                var name=split(required(b,"fullName"));
                var pwd=text(b,"password");
                require(id!=null || pwd!=null);
                yield persist(actor,id,utilisateurs,new UtilisateurDto(id,required(b,"email"),required(b,"role"),
                    enabled(text(b,"status")),pwd,name[0],name[1]),Utilisateur.class,UtilisateurDto::id);
            }
            default -> throw new ResponseStatusException(HttpStatus.NOT_FOUND);
        };
        return view(row);
    }

    private static java.math.BigDecimal weight(JsonNode b){
        String value=text(b,"coefficient");
        if(value==null) value=text(b,"weeklyHours");
        return value==null?java.math.BigDecimal.ONE:new java.math.BigDecimal(value);
    }

    private Matiere subject(JsonNode b){
        return one(db.all(Matiere.class),m->m.nom.equalsIgnoreCase(required(b,"subjectName")));
    }

    private Eleve student(Utilisateur actor,Long id,JsonNode b,String fullName){
        var name=split(fullName);
        var uid=id==null?account(b,"ELEVE",name).id:db.get(Eleve.class,id).utilisateur;
        if(id!=null) syncAccount(b,uid,name);
        return persist(actor,id,eleves,new EleveDto(id,uid,text(b,"matricule"),
            name[1],name[0],date(text(b,"birthDate")),text(b,"guardianPhone")!=null?text(b,"guardianPhone"):text(b,"guardianContact"),text(b,"address")),Eleve.class,EleveDto::id);
    }

    private Seance timetable(Utilisateur actor,Long id,JsonNode b){
        var room=id(b,"roomId");
        if(room==null) room=one(db.all(Salle.class),r->r.numero.equalsIgnoreCase(required(b,"roomCode"))).id;
        var assignment=id(b,"affectationId");
        if(assignment==null){
            var c=group(b,"className");
            var subject=subject(b);
            var teacher=one(db.all(Enseignant.class),t->full(t.prenom,t.nom).equalsIgnoreCase(required(b,"teacherFull")));
            var existing=db.all(Affectation.class).stream().filter(a->a.classe.equals(c.id)
                && a.matiere.equals(subject.id) && a.enseignant.equals(teacher.id)).findFirst();
            assignment=existing.map(a->a.id).orElseGet(()->persist(actor,null,affectations,
                new AffectationDto(null,teacher.id,c.id,subject.id,java.math.BigDecimal.ONE),
                Affectation.class,AffectationDto::id).id);
        }
        LocalDateTime start,end;
        if(text(b,"dateDebut")!=null){
            start=LocalDateTime.parse(required(b,"dateDebut"));
            end=LocalDateTime.parse(required(b,"dateFin"));
        } else {
            var week=List.of("lundi","mardi","mercredi","jeudi","vendredi","samedi","dimanche");
            int index=week.indexOf(required(b,"day").toLowerCase(Locale.ROOT));
            require(index>=0);
            var times=required(b,"slot").split("[^0-9:]+");
            require(times.length==2);
            var day=year(b).debut.with(java.time.temporal.TemporalAdjusters.nextOrSame(DayOfWeek.of(index+1)));
            start=day.atTime(LocalTime.parse(times[0]));
            end=day.atTime(LocalTime.parse(times[1]));
        }
        return persist(actor,id,seances,new SeanceDto(id,assignment,room,start,end,false,b.path("typeSeance").asText("COURS")),Seance.class,SeanceDto::id);
    }

    private static boolean enabled(String state){
        if(state==null) return true;
        return switch(java.text.Normalizer.normalize(state,java.text.Normalizer.Form.NFD).replaceAll("\\p{M}","").toUpperCase(Locale.ROOT)){
            case "ACTIVE","ACTIF","ACTIVATED","ACTIVEE" -> true;
            case "INACTIVE","INACTIF","PENDING","EN ATTENTE","DESACTIVE","BLOQUE","BLOCKED","SUSPENDED","SUSPENDU" -> false;
            default -> throw new ResponseStatusException(HttpStatus.BAD_REQUEST);
        };
    }

    private static String status(String state){
        if(state==null) return "ACTIVE";
        return switch(java.text.Normalizer.normalize(state,java.text.Normalizer.Form.NFD).replaceAll("\\p{M}","").toUpperCase(Locale.ROOT)){
            case "ACTIVE","ACTIF","ACCEPTEE","VALIDEE","INSCRIT","INSCRITE","ACCEPTE" -> "ACTIVE";
            case "ANNULEE","ANNULE","REFUSEE","REFUSE" -> "ANNULEE";
            case "TERMINEE","TERMINE" -> "TERMINEE";
            case "TRANSFEREE","TRANSFERE" -> "TRANSFEREE";
            case "CLOTUREE" -> "CLOTUREE";
            default -> throw new ResponseStatusException(HttpStatus.BAD_REQUEST);
        };
    }

    public void delete(Utilisateur actor,String key,Long id){
        allow(actor.role.equals("ADMIN"));
        switch(key){
            case "levels" -> niveaux.removeAsAdmin(actor,id);
            case "tracks" -> filieres.removeAsAdmin(actor,id);
            case "classes" -> classes.removeAsAdmin(actor,id);
            case "subjects" -> matieres.removeAsAdmin(actor,id);
            case "rooms" -> salles.removeAsAdmin(actor,id);
            case "students" -> eleves.removeAsAdmin(actor,id);
            case "teachers" -> enseignants.removeAsAdmin(actor,id);
            case "enrollments" -> inscriptions.removeAsAdmin(actor,id);
            case "assignments" -> affectations.removeAsAdmin(actor,id);
            case "timetable" -> seances.removeAsAdmin(actor,id);
            case "users" -> utilisateurs.removeAsAdmin(actor,id);
            default -> throw new ResponseStatusException(HttpStatus.METHOD_NOT_ALLOWED);
        }
    }

    public Map<String,Object> activate(Utilisateur actor,Long key){
        allow(actor.role.equals("ADMIN"));
        db.lock();
        var a=db.get(Annee.class,key);
        return save(actor,"school-years",key,com.fasterxml.jackson.databind.node.JsonNodeFactory.instance.objectNode()
            .put("startDate",a.debut.toString()).put("endDate",a.fin.toString()).put("label",a.libelle).put("isCurrent",true));
    }

    public Map<String,Object> changeStatus(Utilisateur actor,String key,Long id,JsonNode body){
        allow(actor.role.equals("ADMIN"));
        db.lock();
        String next=required(body,"status");
        if(key.equals("users")){
            var u=db.get(Utilisateur.class,id);
            return view(persist(actor,id,utilisateurs,new UtilisateurDto(id,u.email,u.role,
                enabled(next),null,u.prenom,u.nom),Utilisateur.class,UtilisateurDto::id));
        }
        require(key.equals("enrollments"));
        var i=db.get(Inscription.class,id);
        return view(persist(actor,id,inscriptions,new InscriptionDto(id,i.eleve,i.classe,i.entree,status(next)),Inscription.class,InscriptionDto::id));
    }

    public List<Map<String,Object>> list(Utilisateur actor,String key,Long schoolYearId,Long classId){
        allow(actor.role.equals("ADMIN"));
        var type=types.get(key);
        if(type==null) throw new ResponseStatusException(HttpStatus.NOT_FOUND);
        return db.all(type).stream().map(this::view)
            .filter(m->schoolYearId==null || schoolYearId.equals(m.get("schoolYearId")))
            .filter(m->classId==null || classId.equals(m.get("classId"))).toList();
    }

    public Map<String,Object> bootstrap(Utilisateur actor){
        allow(actor.role.equals("ADMIN"));
        var data=new LinkedHashMap<String,Object>();
        for(var key:types.keySet()) data.put(key.equals("school-years")?"schoolYears":key,list(actor,key,null,null));
        return data;
    }

    private Map<String,Object> view(Row row){
        Map<String,Object> m=new LinkedHashMap<>();
        m.put("id",row.id);
        if(row instanceof Utilisateur u) return AccountController.profile(u);
        if(row instanceof Annee a){
            m.put("label",a.libelle);
            m.put("startDate",DMY.format(a.debut));
            m.put("endDate",DMY.format(a.fin));
            m.put("isCurrent",a.actif);
            m.put("status",Boolean.TRUE.equals(a.actif)?"En cours":"Cloturee");
        } else if(row instanceof Periode p){
            m.put("label",p.nom);
            m.put("schoolYearId",p.annee);
            m.put("startDate",DMY.format(p.debut));
            m.put("endDate",DMY.format(p.fin));
        } else if(row instanceof Niveau n) m.put("name",n.nom);
        else if(row instanceof Filiere f){
            m.put("name",f.nom);
            m.put("description",f.description);
        } else if(row instanceof Matiere s){
            m.put("name",s.nom);
            m.put("code",s.code);
            m.put("description",s.description);
        } else if(row instanceof Salle r){
            m.put("code",r.numero);
            m.put("capacity",r.capacite);
            m.put("type",r.type);
        } else if(row instanceof Classe c){
            m.put("name",c.nom);
            m.put("schoolYearId",c.annee);
            m.put("schoolYearLabel",db.get(Annee.class,c.annee).libelle);
            m.put("level",db.get(Niveau.class,c.niveau).nom);
            m.put("levelId",c.niveau);
            m.put("trackId",c.filiere);
            m.put("track",c.filiere==null?null:db.get(Filiere.class,c.filiere).nom);
            m.put("capacity",c.capacite);
        } else if(row instanceof Eleve e){
            m.put("fullName",full(e.prenom,e.nom));
            m.put("matricule",e.matricule);
            db.all(Inscription.class).stream().filter(i->i.eleve.equals(e.id) && i.statut.equals("ACTIVE"))
                .filter(i->Boolean.TRUE.equals(db.get(Annee.class,i.annee).actif)).findFirst().ifPresent(i->{
                    var c=db.get(Classe.class,i.classe);
                    m.put("className",c.nom);
                    m.put("level",db.get(Niveau.class,c.niveau).nom);
            m.put("levelId",c.niveau);
            m.put("trackId",c.filiere);
                });
            m.put("birthDate",e.dateNaissance==null?null:DMY.format(e.dateNaissance));
            m.put("guardianPhone",e.telephone);
            m.put("address",e.adresse);
            profile(m,e.utilisateur);
        } else if(row instanceof Enseignant t){
            m.put("code",t.matricule);
            m.put("fullName",full(t.prenom,t.nom));
            m.put("specialty",t.specialite);
            m.put("hireDate",t.dateEmbauche==null?null:DMY.format(t.dateEmbauche));
            m.put("phone",t.telephone);
            profile(m,t.utilisateur);
        } else if(row instanceof Inscription i){
            var student=db.get(Eleve.class,i.eleve);
            m.put("studentName",full(student.prenom,student.nom));
            m.put("guardianContact",student.telephone);
            m.put("notes",null);
            m.put("studentId",i.eleve);
            m.put("classId",i.classe);
            m.put("requestedClass",db.get(Classe.class,i.classe).nom);
            m.put("schoolYearId",i.annee);
            m.put("rawStatus",i.statut);
            m.put("status",i.statut);
            m.put("dossierNumber","INS-"+i.id);
            m.put("submittedDate",DMY.format(i.entree));
            m.put("birthDate",student.dateNaissance==null?null:DMY.format(student.dateNaissance));
        } else if(row instanceof Affectation a){
            course(m,a);
            m.put("coefficient",a.coefficient);
            m.put("weeklyHours",a.coefficient);
            m.put("role","ENSEIGNANT");
        } else if(row instanceof Seance s){
            course(m,db.get(Affectation.class,s.affectation));
            m.put("roomId",s.salle);
            m.put("roomCode",db.get(Salle.class,s.salle).numero);
            m.put("classId",db.get(Affectation.class,s.affectation).classe);
            m.put("cancelled",s.annulee);
            m.put("affectationId",s.affectation);
            m.put("dateDebut",s.debut);
            m.put("dateFin",s.fin);
            m.put("day",s.debut.getDayOfWeek().getDisplayName(java.time.format.TextStyle.FULL,Locale.FRENCH));
            m.put("slot",s.debut.toLocalTime()+" - "+s.fin.toLocalTime());
            m.put("typeSeance",s.type);
        }
        return m;
    }

    private void course(Map<String,Object> m,Affectation a){
        var t=db.get(Enseignant.class,a.enseignant);
        m.put("teacherId",t.id);
        m.put("teacherName",full(t.prenom,t.nom));
        m.put("teacherFull",full(t.prenom,t.nom));
        m.put("teacherShort",t.prenom.substring(0,1)+". "+t.nom);
        m.put("classId",a.classe);
        m.put("className",db.get(Classe.class,a.classe).nom);
        m.put("schoolYearId",db.get(Classe.class,a.classe).annee);
        m.put("subjectId",a.matiere);
        m.put("subjectName",db.get(Matiere.class,a.matiere).nom);
    }

    private void profile(Map<String,Object> data,Long id){
        if(id==null){ data.put("status","SANS_COMPTE"); return; }
        var u=db.get(Utilisateur.class,id);
        data.put("utilisateurId",id);
        data.put("email",u.email);
        data.put("status",switch(u.statut()){
            case "ACTIF" -> "ACTIVE";
            case "EN_ATTENTE" -> "PENDING";
            default -> u.statut();
        });
    }
}
