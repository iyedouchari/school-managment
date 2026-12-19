package com.school.management.integration;

import org.junit.jupiter.api.Test;
import static org.junit.jupiter.api.Assertions.*;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.boot.test.autoconfigure.web.servlet.AutoConfigureMockMvc;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.test.web.servlet.request.MockHttpServletRequestBuilder;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.*;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.*;
import com.fasterxml.jackson.databind.*;

@SpringBootTest(properties={"spring.datasource.url=jdbc:h2:mem:test;MODE=Oracle","school.email=admin@school.local","school.password=Campus-Local-2026"})
@AutoConfigureMockMvc
class SchoolTest {
    @Autowired MockMvc mvc;
    @Autowired ObjectMapper mapper;
    String root="/api/v1/";
    JsonNode send(MockHttpServletRequestBuilder req,String token,String body,int code)throws Exception{
        if(token!=null) req.header("Authorization","Bearer "+token);
        var text=mvc.perform(req.contentType("application/json").content(body.replace((char)39,(char)34)))
            .andExpect(status().is(code)).andReturn().getResponse().getContentAsString();
        return mapper.readTree(text);
    }
    String login(String name)throws Exception{
        return send(post(root+"auth/login"),null,"{'email':'"+name+"@school.local','password':'Campus-Local-2026'}",200).get("token").asText();
    }
    void add(String token,String path,String body)throws Exception{
        send(post(root+path),token,"{"+body+"}",201);
    }
    @Test void workflow()throws Exception{
        String a=login("admin");
        add(a,"utilisateurs","'email':'teacher@school.local','password':'Campus-Local-2026','role':'ENSEIGNANT','actif':true");
        add(a,"utilisateurs","'email':'student@school.local','password':'Campus-Local-2026','role':'ELEVE','actif':true");
        String t=login("teacher"),s=login("student");
        send(get(root+"utilisateurs"),s,"",403);
        add(a,"enseignants","'utilisateur':2,'nom':'A','prenom':'B','matricule':'T','specialite':'Math'");
        add(a,"eleves","'utilisateur':3,'nom':'C','prenom':'D','matricule':'S'");
        add(a,"annees-scolaires","'libelle':'2026','debut':'2026-01-01','fin':'2026-12-31','cloture':false");
        add(a,"periodes","'annee':1,'nom':'P1','debut':'2026-01-01','fin':'2026-06-30','cloture':false");
        add(a,"niveaux","'nom':'N'");
        add(a,"classes","'annee':1,'niveau':1,'nom':'C'");
        add(a,"matieres","'nom':'Math','code':'M'");
        add(a,"inscriptions","'eleve':1,'classe':1,'entree':'2026-01-01','statut':'ACTIVE'");
        add(a,"affectations","'enseignant':1,'classe':1,'matiere':1,'coefficient':2");
        add(a,"salles","'numero':'101','capacite':30");
        String lesson="'affectation':1,'salle':1,'debut':'2026-03-01T08:00','fin':'2026-03-01T09:00','annulee':false";
        add(a,"seances",lesson);
        send(post(root+"seances"),a,"{"+lesson+"}",409);
        add(t,"evaluations","'affectation':1,'periode':1,'jour':'2026-03-01','titre':'Test','type':'DS','coefficient':1,'bareme':10");
        String grade="{'evaluation':1,'inscription':1,'valeur':8}";
        send(post(root+"notes"),s,grade,403);
        send(post(root+"notes"),t,grade.replace("8","11"),400);
        send(post(root+"notes"),t,grade,201);
        String b="{'inscription':1,'periode':1,'statut':'BROUILLON'}";
        send(post(root+"bulletins"),a,b,201);
        org.junit.jupiter.api.Assertions.assertEquals(0,send(get(root+"bulletins"),s,"",200).size());
        send(put(root+"bulletins/1"),a,b.replace("BROUILLON","PUBLIE"),200);
        org.junit.jupiter.api.Assertions.assertEquals(16,send(get(root+"bulletins"),s,"",200).get(0).get("moyenne").asInt());
        var snapshot=send(get(root+"bulletins"),s,"",200).get(0).get("snapshot").asText();
        assertEquals(16,mapper.readTree(snapshot).at("/subjects/1/moyenne").asInt());
        send(put(root+"evaluations/1/notes"),t,"[{'id':1,'inscription':1,'valeur':7,'commentaire':'Bien'}]",200);
        assertEquals(14,send(get(root+"me/statistiques"),s,"",200).at("/0/subjects/1/moyenne").asInt());
        assertEquals(snapshot,send(get(root+"bulletins"),s,"",200).get(0).get("snapshot").asText());
        send(get(root+"me/contacts"),s,"",403);
        send(post(root+"bulletins/lot"),s,"[]",403);
        send(delete(root+"evaluations/1"),t,"",400);
    }
}
