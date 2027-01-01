package com.school.management.common.service;

import com.school.management.affectation.entity.Affectation;
import com.school.management.anneescolaire.entity.Annee;
import com.school.management.classe.entity.Classe;
import com.school.management.common.entity.Row;
import com.school.management.common.mapper.DtoMapper;
import com.school.management.common.repository.Catalog;
import com.school.management.common.validation.Scope;
import com.school.management.inscription.entity.Inscription;
import com.school.management.periode.entity.Periode;
import com.school.management.utilisateur.entity.Utilisateur;
import java.time.*;
import java.util.*;
import org.springframework.data.domain.Sort;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.http.HttpStatus;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;
import static com.school.management.common.validation.Rules.*;

@Transactional
public abstract class CrudService<E extends Row,D> {
    protected final Catalog db;
    protected final JpaRepository<E,Long> repository;
    protected final DtoMapper<E,D> mapper;

    protected CrudService(Catalog db, JpaRepository<E,Long> repository, DtoMapper<E,D> mapper){
        this.db=db;
        this.repository=repository;
        this.mapper=mapper;
    }

    protected boolean archived(E row){ return false; }

    @Transactional(readOnly=true)
    public List<D> archivedProfiles(Utilisateur user,int page,int size){
        allow("ADMIN".equals(user.role));
        return page(user,"",page,size,true);
    }

    @Transactional(readOnly=true)
    public List<D> list(Utilisateur user,String query,int page,int size){
        return page(user,query,page,size,false);
    }

    private List<D> page(Utilisateur user,String query,int page,int size,boolean history){
        require(page>=0 && size>0 && size<=500);
        var scope=new Scope(db,user);
        String q=query.toLowerCase(Locale.ROOT);
        return repository.findAll(Sort.by("id")).stream()
            .filter(scope::read).filter(r -> archived(r)==history).map(mapper::toDto)
            .filter(dto->q.isBlank() || dto.toString().toLowerCase(Locale.ROOT).contains(q))
            .skip((long)page*size).limit(size).toList();
    }

    public D save(Utilisateur user,Long id,D input){
        db.lock();
        var scope=new Scope(db,user);
        E old=id==null?null:repository.findById(id).orElseThrow(()->new ResponseStatusException(HttpStatus.NOT_FOUND));
        if(old!=null) allow(scope.write(old));
        E row=mapper.toEntity(input);
        row.id=id;
        allow(scope.write(row));
        validate(user,row,old,input);
        return mapper.toDto(repository.save(row));
    }

    public void removeAsAdmin(Utilisateur user,Long id){
        allow("ADMIN".equals(user.role));
        db.lock();
        var record=repository.findById(id).orElseThrow(()->new ResponseStatusException(HttpStatus.NOT_FOUND));
        if(record instanceof Utilisateur) require(!user.id.equals(id));
        repository.delete(record);
        repository.flush();
    }

    protected abstract void validate(Utilisateur user,E row,E old,D input);

    protected Annee year(Long classe){return db.get(Annee.class,db.get(Classe.class,classe).annee);}
    protected boolean within(LocalDate date,LocalDate start,LocalDate end){
        return !date.isBefore(start) && !date.isAfter(end);
    }
    protected void period(Periode p,Long classe){
        Annee y=year(classe);
        require(p.annee.equals(y.id) && !p.cloture && !y.cloture);
    }
    protected void enrolled(Long id,Long course){
        var i=db.get(Inscription.class,id);
        var a=db.get(Affectation.class,course);
        require(i.classe.equals(a.classe) && "ACTIVE".equals(i.statut) && !year(i.classe).cloture);
    }
}
