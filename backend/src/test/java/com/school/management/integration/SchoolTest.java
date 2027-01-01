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

@org.springframework.test.context.ContextConfiguration(initializers=SchoolTest.TestDatabase.class)
@SpringBootTest(properties={"spring.datasource.url="+SchoolTest.URL,"spring.datasource.username=sa","spring.datasource.password=","spring.profiles.active=test","school.email=admin@school.local","school.password=Campus-Local-2026"})
@AutoConfigureMockMvc
class SchoolTest {
    @Autowired org.springframework.jdbc.core.JdbcTemplate jdbc;
    static final String URL="jdbc:h2:mem:school_test;MODE=Oracle;DB_CLOSE_DELAY=-1";
    // Prepare the isolated fixture before Spring starts. The application only validates it.
    public static class TestDatabase implements org.springframework.context.ApplicationContextInitializer<org.springframework.context.ConfigurableApplicationContext> {
        public void initialize(org.springframework.context.ConfigurableApplicationContext context){
            UnifiedSchema.withAdministrator(URL,context.getEnvironment());
        }
    }
    @Autowired jakarta.persistence.EntityManagerFactory entityManager;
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
        assertEquals("validate",entityManager.getProperties().get("hibernate.hbm2ddl.auto"));
        assertEquals(0,jdbc.queryForObject("select count(*) from information_schema.tables where table_name like 'SC!_%' escape '!' or lower(table_name)='flyway_schema_history'",Integer.class));
        assertEquals("UP",send(get("/api/health"),null,"",200).path("status").asText());
        send(get(root+"utilisateurs"),null,"",401);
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
        assertEquals("Test",send(get(root+"evaluations/1"),t,"",200).get("titre").asText());
        send(put(root+"evaluations/1/notes"),t,"[null]",400);
        send(put(root+"evaluations/1/notes"),t,"[{'inscription':1,'valeur':0.00001}]",400);
        String attendance="[{'inscription':1,'statut':'RETARD','justification':'Bus'}]";
        send(put(root+"seances/1/absences"),s,attendance,403);
        send(put(root+"seances/1/absences"),t,attendance,200);
        send(put(root+"seances/1/absences"),t,attendance,409);
        assertEquals("RETARD",send(get(root+"absences"),s,"",200).at("/0/statut").asText());
        assertEquals(1,send(get(root+"me/dashboard"),t,"",200).get("aSaisir").asInt());
        assertTrue(send(get(root+"me/dashboard"),s,"",200).get("moyenne").isNull());
        String grade="{'evaluation':1,'inscription':1,'valeur':8}";
        send(post(root+"notes"),s,grade,403);
        send(post(root+"notes"),t,grade.replace("8","11"),400);
        send(post(root+"notes"),t,grade,201);
        send(post(root+"notes"),t,grade,409);
        send(put(root+"evaluations/1/notes"),t,"[{'id':1,'inscription':1,'valeur':0},{'id':1,'inscription':1,'valeur':5}]",400);
        assertEquals(8,send(get(root+"notes"),s,"",200).at("/0/valeur").asInt());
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
        var overview=send(get(root+"me/dashboard"),s,"",200);
        assertEquals(14,overview.get("moyenne").asInt());
        assertEquals(1,overview.get("retards").asInt());
        assertEquals(1,overview.get("publies").asInt());
        assertEquals(0,send(get(root+"me/dashboard"),t,"",200).get("aSaisir").asInt());
        assertEquals(1,send(get(root+"me/dashboard"),a,"",200).get("notes").asInt());
        String material="{'affectation':1,'type':'DEVOIR','titre':'Test','consignes':'Lire','fichier':'";
        send(post(root+"ressources"),t,material+"JVBERi0='}",400);
        byte[] pdf="%PDF-1.4\n%%EOF".getBytes(java.nio.charset.StandardCharsets.US_ASCII);
        send(post(root+"ressources"),t,material+java.util.Base64.getEncoder().encodeToString(pdf)+"'}",201);
        mvc.perform(get(root+"ressources/1/fichier").header("Authorization","Bearer "+s))
            .andExpect(status().isOk()).andExpect(content().bytes(pdf));
        send(get(root+"ressources/1/fichier"),a,"",403);
        send(delete(root+"evaluations/1"),t,"",400);
        mvc.perform(get(root+"bulletins/1/pdf").header("Authorization","Bearer "+s))
            .andExpect(status().isOk()).andExpect(content().contentType("application/pdf"))
            .andExpect(result->{
                var reportBytes=result.getResponse().getContentAsByteArray();
                assertTrue(new String(reportBytes,java.nio.charset.StandardCharsets.US_ASCII).startsWith("%PDF-"));
                java.nio.file.Files.write(java.nio.file.Path.of("target/test-report.pdf"),reportBytes);
            });
        send(get(root+"bulletins/1/pdf"),t,"",403);
        verifyClassBoundaries(a,t,s);
        verifyReactContracts(a,t,s);
        verifySchooljee(a,t,s);
        verifyHistory(a,t,s);
        verifyAdministration(a,t,s);
        String request="{'firstName':'Jean','lastName':'Test','role':'ENSEIGNANT','email':'demande@example.org','password':'Campus-Example-2026'}";
        send(post(root+"auth/register"),null,request.replace("ENSEIGNANT","ADMIN"),400);
        var signup=send(post(root+"auth/register"),null,request,201);
        assertEquals("PENDING",signup.get("status").asText());
        assertEquals("ENSEIGNANT",signup.get("role").asText());
        send(get("/api/admin/bootstrap"),t,"",403);
        send(get("/api/admin/teachers"),s,"",403);
        verifyConcurrentWrites(a);
        var yearRecord=send(get(root+"annees-scolaires"),a,"",200).get(0);
        send(patch("/api/admin/school-years/"+yearRecord.get("id")+"/activate"),s,"",403);
        send(patch("/api/admin/school-years/"+yearRecord.get("id")+"/activate"),a,"",200);
        assertTrue(send(get(root+"annees-scolaires"),a,"",200).get(0).get("actif").asBoolean());
        var form=send(get(root+"salles"),a,"",200).get(0).deepCopy();
        String room=mapper.writeValueAsString(form);
        send(put(root+"salles/"+form.get("id")),t,room,403);
        send(put(root+"salles/"+form.get("id")),a,room,200);
        send(get("/api/admin/bootstrap"),s,"",403);
        send(get("/api/admin/bootstrap"),t,"",403);
        var lists=send(get("/api/admin/bootstrap"),a,"",200);
        assertTrue(lists.get("assignments").isArray());
        assertTrue(lists.get("teachers").isArray());
        for(var internal:java.util.List.of("resetHash","passwordHash","revision","resetExpiration"))
            assertFalse(lists.toString().contains(internal));
    }

    private void verifySchooljee(String admin,String teacher,String student)throws Exception{
        var presence=send(get(root+"absences"),student,"",200).get(0);
        assertTrue(presence.get("dateSaisie").isTextual());
        String attendance="{'seance':1,'inscription':1,'statut':'JUSTIFIE','justification':'"+"x".repeat(1000)+"'}";
        var updated=send(put(root+"absences/"+presence.get("id")),teacher,attendance,200);
        assertEquals(presence.get("dateSaisie"),updated.get("dateSaisie"));
        var totals=send(get(root+"me/dashboard"),student,"",200);
        assertEquals(1,totals.get("justifiees").asInt());
        assertEquals(1,totals.get("absences").asInt());
        send(put(root+"absences/"+presence.get("id")),teacher,attendance.replace("JUSTIFIE","RETARD"),200);
        String link="{'affectation':1,'type':'COURS','titre':'Guide','description':'Lire','fichierUrl':'https://example.org/guide'}";
        send(post(root+"ressources"),teacher,link.replace("https:","http:"),400);
        var file=send(post(root+"ressources"),teacher,link,201);
        assertEquals("Lire",file.get("consignes").asText());
        assertTrue(file.get("dateAjout").isTextual());
        var revised=send(put(root+"ressources/"+file.get("id")),teacher,link.replace("COURS","EXERCICE"),200);
        assertEquals(file.get("dateAjout"),revised.get("dateAjout"));
        assertEquals("https://example.org/guide",revised.get("fichierUrl").asText());
        mapper.writeValue(new java.io.File("target/schooljee-contracts.json"),
            java.util.Map.of("resource",revised,"attendance",updated,"totals",totals));
        send(delete(root+"ressources/"+file.get("id")),teacher,"",200);
        verifyConstraints();
    }

    private void verifyConstraints(){
        var violation=org.springframework.dao.DataIntegrityViolationException.class;
        assertThrows(violation,()->jdbc.update("update bulletin set moyenne=21"));
        assertThrows(violation,()->jdbc.update("update bulletin set statut='INVALID'"));
        assertThrows(violation,()->jdbc.update("update absence set statut='INVALID'"));
        assertThrows(violation,()->jdbc.update("update ressource set type='INVALID'"));
        assertThrows(violation,()->jdbc.update("update evaluation set bareme=null"));
        assertEquals(4,jdbc.queryForObject("""
            select count(*) from information_schema.columns
            where column_default is not null and is_nullable='NO' and
            ((table_name='EVALUATION' and column_name in ('BAREME','COEFFICIENT')) or
            (table_name in ('ABSENCE','BULLETIN') and column_name='STATUT'))
            """,Integer.class));
    }

    private void verifyConcurrentWrites(String admin) throws Exception {
        var ready=new java.util.concurrent.CountDownLatch(2);
        var go=new java.util.concurrent.CountDownLatch(1);
        var pool=java.util.concurrent.Executors.newFixedThreadPool(2);
        try {
            java.util.concurrent.Callable<Integer> submit=()->{
                ready.countDown();
                assertTrue(go.await(10,java.util.concurrent.TimeUnit.SECONDS));
                return mvc.perform(post(root+"niveaux").header("Authorization","Bearer "+admin)
                    .contentType("application/json").content("{'nom':'Concurrent'}".replace((char)39,(char)34)))
                    .andReturn().getResponse().getStatus();
            };
            var left=pool.submit(submit);
            var right=pool.submit(submit);
            assertTrue(ready.await(10,java.util.concurrent.TimeUnit.SECONDS));
            go.countDown();
            var codes=java.util.List.of(left.get(15,java.util.concurrent.TimeUnit.SECONDS),
                right.get(15,java.util.concurrent.TimeUnit.SECONDS));
            assertEquals(java.util.List.of(201,409),codes.stream().sorted().toList());
            assertEquals(1,jdbc.queryForObject("select count(*) from niveau where nom='Concurrent'",Integer.class));
        } finally {
            go.countDown();
            pool.shutdownNow();
        }
    }

    private void verifyAdministration(String admin,String teacher,String student)throws Exception{
        for(String collection:java.util.List.of("utilisateurs","eleves","enseignants","annees-scolaires",
            "periodes","niveaux","filieres","classes","matieres","inscriptions","affectations","salles","seances")){
            assertTrue(send(get(root+collection+"?page=0&size=500"),admin,"",200).isArray(),collection);
        }
        send(delete(root+"niveaux/1"),student,"",403);
        send(delete(root+"niveaux/1"),teacher,"",403);
        send(delete(root+"niveaux/1"),admin,"",409);
        send(delete(root+"utilisateurs/1"),admin,"",400);
        send(delete(root+"utilisateurs/2/dossier/999999"),admin,"",400);
        send(delete(root+"utilisateurs/2/dossier/1"),teacher,"",403);
        send(get(root+"auth/me"),teacher,"",200);
        send(delete(root+"periodes/1"),admin,"",405);
        var level=send(post(root+"niveaux"),admin,"{'nom':'Temporary'}",201);
        String levelPath=root+"niveaux/"+level.get("id");
        send(delete(levelPath),admin,"",204);
        send(delete(levelPath),admin,"",404);
        String email="pending@school.local";
        String credentials="{'email':'"+email+"','password':'Campus-Local-2026'}";
        send(post(root+"auth/inscription"),null,credentials,200);
        send(post(root+"auth/login"),null,credentials,403);
        var user=send(get(root+"utilisateurs?q=pending"),admin,"",200).get(0);
        assertFalse(user.get("actif").asBoolean());
        assertFalse(user.has("password"));
        String body="{'email':'"+email+"','role':'ELEVE','actif':true}";
        String path=root+"utilisateurs/"+user.get("id");
        send(put(path),teacher,body,403);
        send(put(path),student,body,403);
        send(put(path),admin,body,400);
        send(post(root+"auth/demandes/"+user.get("id")+"/valider"),admin,"{}",400);
        send(post(root+"auth/demandes/"+user.get("id")+"/refuser"),admin,"{'motif':'Dossier incomplet'}",200);
        send(post(root+"auth/login"),null,credentials,403);
        email="security@school.local";
        credentials=credentials.replace("pending@school.local",email);
        user=send(post(root+"utilisateurs"),admin,"{'email':'"+email+"','role':'ELEVE','actif':true,'password':'Campus-Local-2026'}",201);
        String token=login("security");
        send(get(root+"auth/me"),token,"",200);
        send(post(root+"auth/password"),token,"{'previous':'Campus-Local-2026','password':'Changed-Local-2026'}",200);
        send(get(root+"auth/me"),token,"",401);
        var next=send(post(root+"auth/login"),null,credentials.replace("Campus-","Changed-"),200).get("token").asText();
        var issue=root+"auth/recovery/"+user.get("id");
        send(post(issue),student,"",403);
        String code=send(post(issue),admin,"",200).get("code").asText();
        String reset="{'email':'"+email+"','code':'"+code+"','newPassword':'Changed-Local-2027'}";
        send(post("/api/auth/reset-password"),null,reset.replace(code,"wrong"),400);
        send(post("/api/auth/reset-password"),null,reset,200);
        send(post("/api/auth/reset-password"),null,reset,400);
        send(get(root+"auth/me"),next,"",401);
        send(post(root+"auth/login"),null,credentials.replace("Campus-Local-2026","Changed-Local-2027"),200);
    }

    private void verifyHistory(String admin,String teacher,String student)throws Exception{
        String mark="{'evaluation':1,'inscription':1,'valeur':0}";
        send(put(root+"notes/1"),student,mark,403);
        send(put(root+"notes/1"),teacher,mark,200);
        assertEquals(0,send(get(root+"me/dashboard"),student,"",200).get("moyenne").asInt());
        String entry="{'seance':1,'inscription':2,'statut':'PRESENT'}";
        send(post(root+"absences"),teacher,entry.replace("PRESENT","INVALID"),400);
        var row=send(post(root+"absences"),teacher,entry,201);
        send(put(root+"absences/"+row.get("id")),teacher,entry.replace("PRESENT","ABSENT"),200);
        assertEquals(1,send(get(root+"me/dashboard"),teacher,"",200).get("absences").asInt());
        send(put(root+"inscriptions/1"),admin,"{'eleve':1,'classe':1,'entree':'2026-01-01','statut':'CLOTUREE'}",200);
        send(put(root+"notes/1"),teacher,mark,400);
        send(get(root+"ressources/1/fichier"),student,"",403);
        assertEquals(0,send(get(root+"seances"),student,"",200).size());
        var history=send(get(root+"absences"),student,"",200).get(0);
        assertEquals("Math",history.get("matiere").asText());
        assertTrue(history.get("debut").asText().startsWith("2026-03-01"));
        assertEquals(1,send(get(root+"bulletins"),student,"",200).size());
        var archived=send(get(root+"notes"),student,"",200);
        assertEquals(1,archived.size());
        assertEquals(10,archived.at("/0/archive/evaluation/bareme").asInt());
        assertEquals(1,archived.at("/0/archive/cours/matiere").asInt());
        var average=send(get(root+"me/dashboard"),student,"",200).get("moyenne");
        assertTrue(average.isNumber());
        assertEquals(0,average.intValue());
        mapper.writeValue(new java.io.File("target/archived-notes.json"),archived);
        assertEquals(0,send(get(root+"evaluations"),student,"",200).size());
        send(delete(root+"ressources/1"),teacher,"",200);
        send(get(root+"ressources/1/fichier"),teacher,"",404);
    }

    private void verifyClassBoundaries(String a,String t,String s)throws Exception{
        add(a,"utilisateurs","'email':'second@school.local','password':'Campus-Local-2026','role':'ENSEIGNANT','actif':true");
        add(a,"utilisateurs","'email':'peer@school.local','password':'Campus-Local-2026','role':'ELEVE','actif':true");
        add(a,"enseignants","'utilisateur':4,'nom':'E','prenom':'F','matricule':'T2','specialite':'Art'");
        add(a,"eleves","'utilisateur':5,'nom':'G','prenom':'H','matricule':'S2'");
        add(a,"inscriptions","'eleve':2,'classe':1,'entree':'2026-01-01','statut':'ACTIVE'");
        add(a,"matieres","'nom':'Art','code':'ART'");
        add(a,"affectations","'enseignant':2,'classe':1,'matiere':2,'coefficient':1");
        String other=login("second"),peer=login("peer");
        for(String path:java.util.List.of("notes","absences","bulletins")){
            assertEquals(0,send(get(root+path),peer,"",200).size());
            assertEquals(0,send(get(root+path),other,"",200).size());
        }
        send(get(root+"bulletins/1/pdf"),peer,"",403);
        send(get(root+"evaluations/1"),other,"",403);
        send(delete(root+"evaluations/1"),other,"",403);
        send(get(root+"ressources/1/fichier"),other,"",403);
        send(delete(root+"ressources/1"),other,"",403);
        send(put(root+"seances/1/absences"),other,"[{'inscription':2,'statut':'PRESENT'}]",403);
        send(put(root+"evaluations/1/notes"),other,"[{'inscription':2,'valeur':0}]",403);
        String exam="{'affectation':2,'periode':1,'jour':'2026-04-01','titre':'Art','type':'DS','coefficient':1,'bareme':20}";
        send(post(root+"evaluations"),t,exam,403);
        send(post(root+"evaluations"),other,exam.replace("04-01","08-01"),400);
        send(post(root+"evaluations"),other,exam,201);
        send(put(root+"evaluations/2"),other,exam.replace("DS","TP"),200);
        send(put(root+"evaluations/2/notes"),other,"[{'inscription':2,'valeur':18,'commentaire':'PrivateArt'}]",200);
        send(put(root+"evaluations/1/notes"),t,"[{'inscription':2,'valeur':0}]",200);
        assertEquals(1,send(get(root+"notes"),s,"",200).size());
        assertEquals(6,send(get(root+"me/dashboard"),peer,"",200).get("moyenne").asInt());
        String draft="{'inscription':2,'periode':1,'statut':'BROUILLON','appreciation':'PrivateOverall'}";
        send(post(root+"bulletins/lot"),other,"["+draft+"]",403);
        send(post(root+"bulletins/lot"),a,"["+draft.replace("PrivateOverall","x".repeat(1001))+"]",400);
        send(post(root+"bulletins/lot"),a,"["+draft+"]",200);
        var report=send(get(root+"bulletins"),a,"",200).get(1);
        String publish=draft.replace("{","{'id':"+report.get("id")+",").replace("BROUILLON","PUBLIE");
        send(post(root+"bulletins/lot"),a,"["+publish+","+publish+"]",400);
        assertEquals(0,send(get(root+"bulletins"),peer,"",200).size());
        String validate=publish.replace("PUBLIE","VALIDE");
        send(post(root+"bulletins/lot"),t,"["+validate+"]",403);
        send(post(root+"bulletins/lot"),a,"["+validate+"]",200);
        assertEquals(0,send(get(root+"bulletins"),peer,"",200).size());
        assertEquals(1,send(get(root+"me/dashboard"),a,"",200).get("valides").asInt());
        var frozen=send(get(root+"bulletins"),a,"",200).get(1);
        assertTrue(frozen.get("dateGeneration").isTextual());
        var mark=send(get(root+"notes"),peer,"",200).get(0);
        String correction="{'evaluation':2,'inscription':2,'valeur':12,'commentaire':'"+"y".repeat(500)+"'}";
        var changed=send(put(root+"notes/"+mark.get("id")),other,correction,200);
        assertEquals(mark.get("dateSaisie"),changed.get("dateSaisie"));
        send(post(root+"bulletins/lot"),a,"["+publish+"]",200);
        var published=send(get(root+"bulletins"),peer,"",200).get(0);
        assertEquals(frozen.get("snapshot"),published.get("snapshot"));
        assertEquals(frozen.get("dateGeneration"),published.get("dateGeneration"));
        assertEquals(6,published.get("moyenne").asInt());
        mapper.writeValue(new java.io.File("target/validated-report.json"),frozen);
        send(post(root+"bulletins/lot"),a,"["+publish+"]",400);
        var view=send(get(root+"bulletins?page=1&size=1"),t,"",200).get(0);
        assertTrue(view.get("moyenne").isNull());
        assertFalse(view.toString().contains("Private"));
        assertEquals(0,send(get(root+"bulletins?q=Private"),t,"",200).size());
        assertTrue(send(get(root+"bulletins"),other,"",200).toString().contains("PrivateArt"));
        assertTrue(send(get(root+"bulletins"),peer,"",200).toString().contains("PrivateOverall"));
        send(post(root+"ressources"),t,"{'affectation':1,'type':'DEVOIR','titre':'Blank','consignes':'  '}",400);
        send(put(root+"ressources/1"),t,"{'affectation':1,'type':'DEVOIR','titre':'Task','consignes':'Read','echeance':'2027-01-01'}",200);
        assertTrue(send(get(root+"ressources"),s,"",200).at("/0/document").asBoolean());
        send(post(root+"evaluations"),other,exam,201);
        send(delete(root+"evaluations/3"),other,"",200);
        send(get(root+"evaluations/3"),other,"",404);
    }

    private void verifyReactContracts(String admin,String teacher,String student)throws Exception{
        var responses=mapper.createObjectNode();
        for(String token:java.util.List.of(admin,teacher,student)){
            var data=responses.putObject(token.equals(admin)?"admin":token.equals(teacher)?"teacher":"student");
            for(String path:java.util.List.of("notes","absences","evaluations","bulletins","ressources","me/dashboard"))
                data.set(path,send(get(root+path+"?page=0"),token,"",200));
        }
        responses.set("contacts",send(get(root+"me/contacts"),teacher,"",200));
        responses.set("stats",send(get(root+"me/statistiques"),student,"",200));
        mapper.writeValue(new java.io.File("target/react-contracts.json"),responses);
    }
}
