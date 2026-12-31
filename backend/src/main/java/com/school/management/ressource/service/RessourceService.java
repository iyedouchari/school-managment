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
    private final com.school.management.ressource.repository.RenduDevoirRepository rendus;
    public RessourceService(Catalog db,RessourceRepository repository,RessourceMapper mapper){
        this(db,repository,mapper,null);
    }
    @org.springframework.beans.factory.annotation.Autowired
    public RessourceService(Catalog db,RessourceRepository repository,RessourceMapper mapper,
            com.school.management.ressource.repository.RenduDevoirRepository rendus){
        super(db,repository,mapper);
        this.rendus=rendus;
    }

    @Override
    protected void validate(Utilisateur user,Ressource f,Ressource old,RessourceDto input){
        f.dateAjout=old==null?java.time.LocalDateTime.now().truncatedTo(java.time.temporal.ChronoUnit.MICROS):old.dateAjout;
        if(old!=null) require(java.util.Objects.equals(f.affectation,old.affectation));
        require(Set.of("SUPPORT","DEVOIR","COURS","EXERCICE","CORRECTION","DOCUMENT","AUTRE").contains(f.type));
        if("DEVOIR".equals(f.type)){
            if(f.modeDevoir==null || f.modeDevoir.isBlank()) f.modeDevoir="EXERCICE";
            require(Set.of("EXERCICE","RENDRE").contains(f.modeDevoir));
        }else{
            f.modeDevoir=null;
        }
        if(input.fichier()!=null){
            f.fichier=Base64.getDecoder().decode(input.fichier());
            require(f.fichier.length<=5000000 && f.fichier.length>=5 &&
                new String(f.fichier,0,5,java.nio.charset.StandardCharsets.US_ASCII).equals("%PDF-") &&
                new String(f.fichier,Math.max(0,f.fichier.length-1024),Math.min(1024,f.fichier.length),
                    java.nio.charset.StandardCharsets.US_ASCII).stripTrailing().endsWith("%%EOF"));
        }else if(old!=null) f.fichier=old.fichier;
        if(f.fichierUrl!=null){
            var uri=java.net.URI.create(f.fichierUrl);
            require("https".equalsIgnoreCase(uri.getScheme()) && uri.getHost()!=null && uri.getUserInfo()==null);
        }
        boolean instructions=f.consignes!=null && !f.consignes.isBlank();
        require(instructions || (!"DEVOIR".equals(f.type) && (f.fichier!=null || f.fichierUrl!=null)));
        String normTitle=f.titre.strip();
        f.titre=normTitle;
        for(var other:db.all(Ressource.class)){
            if(!other.id.equals(f.id) && other.affectation.equals(f.affectation)
                && other.type.equals(f.type) && other.titre.strip().equalsIgnoreCase(normTitle)){
                throw new ResponseStatusException(HttpStatus.CONFLICT,"Publication deja existante pour cette classe.");
            }
        }
    }

    public List<RessourceDto> publishBatch(Utilisateur user,List<Long> affectations,RessourceDto template){
        db.lock();
        allow("ENSEIGNANT".equals(user.role));
        require(affectations!=null && !affectations.isEmpty());
        var unique=new LinkedHashSet<>(affectations);
        require(unique.size()==affectations.size());
        var created=new ArrayList<RessourceDto>(unique.size());
        for(Long affId:unique){
            var item=new RessourceDto(null,affId,template.titre(),template.type(),template.modeDevoir(),
                template.consignes(),template.echeance(),template.fichier(),null,template.fichierUrl(),null);
            created.add(save(user,null,item));
        }
        return created;
    }
    public byte[] download(Utilisateur user,Long id){
        var resource=db.get(Ressource.class,id);
        var scope=new Scope(db,user);
        allow(!scope.admin && scope.read(resource));
        if(resource.fichier==null) throw new ResponseStatusException(HttpStatus.NOT_FOUND);
        return resource.fichier;
    }
    public void delete(Utilisateur user,Long id){
        db.lock();
        var entity=db.get(Ressource.class,id);
        allow(new Scope(db,user).write(entity));
        if(rendus!=null) rendus.deleteAll(rendus.findByRessource(id));
        repository.delete(entity);
    }
}
