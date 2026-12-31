package com.school.management.classe.service;

import com.school.management.anneescolaire.entity.Annee;
import com.school.management.classe.dto.ClasseDto;
import com.school.management.classe.entity.Classe;
import com.school.management.classe.mapper.ClasseMapper;
import com.school.management.classe.repository.ClasseRepository;
import com.school.management.common.repository.Catalog;
import com.school.management.common.service.CrudService;
import com.school.management.utilisateur.entity.Utilisateur;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import static com.school.management.common.validation.Rules.*;

@Service
@Transactional
public class ClasseService extends CrudService<Classe,ClasseDto> {
    public ClasseService(Catalog db,ClasseRepository repository,ClasseMapper mapper){
        super(db,repository,mapper);
    }

    @Override
    protected void validate(Utilisateur user,Classe c,Classe old,ClasseDto input){
        if(old!=null) require(java.util.Objects.equals(c.annee,old.annee));
        if(old!=null) require(java.util.Objects.equals(c.niveau,old.niveau));
        if(old!=null) require(java.util.Objects.equals(c.filiere,old.filiere));
        require(!db.get(Annee.class,c.annee).cloture);
        if(c.capacite!=null && old!=null){
            long enrolled=db.all(com.school.management.inscription.entity.Inscription.class).stream()
                .filter(i->i.classe.equals(old.id) && "ACTIVE".equals(i.statut)).count();
            require(enrolled<=c.capacite);
        }
    }
}
