package com.school.management.common.repository;

import com.school.management.common.entity.Row;
import jakarta.persistence.*;
import java.util.*;
import org.springframework.http.HttpStatus;
import org.springframework.web.server.ResponseStatusException;
import static com.school.management.common.validation.Rules.*;

@org.springframework.stereotype.Repository
public class Catalog {
    @PersistenceContext EntityManager em;
    public <T extends Row> T get(Class<T> type,Long id){
        require(id!=null);
        T row=em.find(type,id);
        if(row==null) throw new ResponseStatusException(HttpStatus.NOT_FOUND);
        return row;
    }
    public <T extends Row> List<T> all(Class<T> type){
        return em.createQuery("select r from "+type.getSimpleName()+" r order by r.id",type).getResultList();
    }
    public void verifyWriteLock(){
        var count=(Number)em.createNativeQuery("select count(*) from write_lock where id=1").getSingleResult();
        if(count.longValue()!=1) throw new IllegalStateException("Missing WRITE_LOCK row 1");
    }

    public void lock(){
        em.createNativeQuery("select id from write_lock where id=1 for update").getSingleResult();
    }
}
