package com.school.management.ressource.service;

import com.school.management.common.repository.Catalog;
import com.school.management.common.service.CrudService;
import com.school.management.common.validation.Scope;
import com.school.management.ressource.dto.RessourceDto;
import com.school.management.ressource.entity.Ressource;
import com.school.management.ressource.mapper.RessourceMapper;
import com.school.management.ressource.repository.RessourceRepository;
import com.school.management.utilisateur.entity.Utilisateur;
import java.util.*;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;
import static com.school.management.common.validation.Rules.*;

@Service
@Transactional
public class RessourceService extends CrudService<Ressource,RessourceDto> {
    public RessourceService(Catalog db,RessourceRepository repository,RessourceMapper mapper){
        super(db,repository,mapper);
    }

    @Override
    protected void validate(Utilisateur user,Ressource f,Ressource old,RessourceDto input){
        if(old!=null) require(java.util.Objects.equals(f.affectation,old.affectation));
        require(Set.of("SUPPORT","DEVOIR").contains(f.type));
        if(input.fichier()!=null){
            f.fichier=Base64.getDecoder().decode(input.fichier());
            require(f.fichier.length<=5000000 && f.fichier.length>=5 &&
                new String(f.fichier,0,5,java.nio.charset.StandardCharsets.US_ASCII).equals("%PDF-"));
        }else if(old!=null) f.fichier=old.fichier;
        require(f.fichier!=null || f.consignes!=null);
    }
    public byte[] download(Utilisateur user,Long id){
        var resource=db.get(Ressource.class,id);
        allow(new Scope(db,user).read(resource));
        if(resource.fichier==null) throw new ResponseStatusException(HttpStatus.NOT_FOUND);
        return resource.fichier;
    }
    public void delete(Utilisateur user,Long id){
        db.lock();
        var entity=db.get(Ressource.class,id);
        allow(new Scope(db,user).write(entity));
        repository.delete(entity);
    }
}
