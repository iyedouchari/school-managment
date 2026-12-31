package com.school.management.emploidutemps.service;

import com.school.management.affectation.entity.Affectation;
import com.school.management.common.repository.Catalog;
import com.school.management.common.service.CrudService;
import com.school.management.emploidutemps.dto.SeanceDto;
import com.school.management.emploidutemps.entity.Seance;
import com.school.management.emploidutemps.mapper.SeanceMapper;
import com.school.management.emploidutemps.repository.SeanceRepository;
import com.school.management.common.validation.Scope;
import com.school.management.salle.entity.Salle;
import com.school.management.utilisateur.entity.Utilisateur;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;
import static com.school.management.common.validation.Rules.*;

@Service
@Transactional
public class SeanceService extends CrudService<Seance,SeanceDto> {
    public SeanceService(Catalog db,SeanceRepository repository,SeanceMapper mapper){
        super(db,repository,mapper);
    }

    @Override
    protected void validate(Utilisateur user,Seance s,Seance old,SeanceDto input){
        if(old!=null) require(java.util.Objects.equals(s.affectation,old.affectation));
        if(s.type==null) s.type=old==null?"COURS":old.type;
        require(java.util.Set.of("COURS","TP","EXAMEN","AUTRE").contains(s.type));
        var a=db.get(Affectation.class,s.affectation);
        var y=year(a.classe);
        require(!y.cloture && s.debut.isBefore(s.fin) && s.debut.toLocalDate().equals(s.fin.toLocalDate())
            && within(s.debut.toLocalDate(),y.debut,y.fin));
        if(!s.annulee) for(var other:db.all(Seance.class)){
            if(other.id.equals(s.id) || other.annulee || !s.debut.isBefore(other.fin) || !s.fin.isAfter(other.debut)) continue;
            var b=db.get(Affectation.class,other.affectation);
            if(a.classe.equals(b.classe) || a.enseignant.equals(b.enseignant) || s.salle.equals(other.salle))
                throw new ResponseStatusException(HttpStatus.CONFLICT);
        }
    }

    public SeanceDto findOrCreateForAppel(Utilisateur user, SeanceDto input){
        db.lock();
        allow("ENSEIGNANT".equals(user.role));
        var scope=new Scope(db,user);
        allow(input.affectation()!=null && scope.courses.contains(input.affectation()));
        for(var existing:db.all(Seance.class)){
            if(!existing.annulee
                && existing.affectation.equals(input.affectation())
                && existing.debut.equals(input.debut())
                && existing.fin.equals(input.fin())){
                return mapper.toDto(existing);
            }
        }
        Long salleId=input.salle();
        if(salleId==null){
            salleId=db.all(Salle.class).stream()
                .filter(room->db.all(Seance.class).stream().noneMatch(other->
                    !other.annulee && other.salle.equals(room.id)
                    && input.debut().isBefore(other.fin) && input.fin().isAfter(other.debut)))
                .map(room->room.id)
                .findFirst()
                .orElseThrow(()->new ResponseStatusException(HttpStatus.CONFLICT,"Aucune salle disponible sur ce creneau."));
        }
        var dto=new SeanceDto(null,input.affectation(),salleId,input.debut(),input.fin(),false,
            input.type()==null?"COURS":input.type());
        var entity=mapper.toEntity(dto);
        validate(user,entity,null,dto);
        return mapper.toDto(repository.save(entity));
    }
}
