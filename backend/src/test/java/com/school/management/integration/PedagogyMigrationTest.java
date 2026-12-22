package com.school.management.integration;

import org.flywaydb.core.Flyway;
import org.junit.jupiter.api.Test;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.jdbc.datasource.DriverManagerDataSource;
import static org.junit.jupiter.api.Assertions.*;

class PedagogyMigrationTest {
    @Test void preservesAcademicHistory() throws Exception {
        var source=new DriverManagerDataSource("jdbc:h2:mem:upgrade;MODE=Oracle","sa","");
        try(var connection=source.getConnection()){
            Flyway.configure().dataSource(source).target("3").load().migrate();
            var db=new JdbcTemplate(source);
            db.batchUpdate(
                "insert into sc_utilisateur values (1,'one@example.org','unused','ENSEIGNANT',0,0)",
                "insert into sc_utilisateur values (2,'two@example.org','unused','ELEVE',0,0)",
                "insert into sc_enseignant values (1,1,'T','A','B','Math')",
                "insert into sc_eleve values (1,2,'S','C','D')",
                "insert into sc_annee values (1,'2025',date '2025-01-01',date '2025-12-31',1)",
                "insert into sc_periode values (1,1,'P',date '2025-01-01',date '2025-06-30',1)",
                "insert into sc_niveau values (1,'N')",
                "insert into sc_classe values (1,1,1,null,'C')",
                "insert into sc_matiere values (1,'M','Math')",
                "insert into sc_inscription values (1,1,1,date '2025-01-01','CLOTUREE')",
                "insert into sc_affectation values (1,1,1,1,1)",
                "insert into sc_salle values (1,'A',20)",
                "insert into sc_seance values (1,1,1,timestamp '2025-02-01 08:00:00',timestamp '2025-02-01 09:00:00',0)",
                "insert into sc_evaluation values (1,1,1,'Test','DS',date '2025-02-01',1.1234,20)",
                "insert into sc_note values (1,1,1,12.3456,'Bien')",
                "insert into sc_absence values (1,1,1,'ABSENT','Bus')",
                "insert into sc_bulletin values (1,1,1,12.35,'Math','PUBLIE','{}','Bon',date '2025-07-01')",
                "insert into sc_ressource values (1,1,'Guide','SUPPORT','Lire',null,null)"
            );
            var v4=Flyway.configure().dataSource(source).target("4").load();
            assertEquals(1,v4.migrate().migrationsExecuted);
            v4.validate();
            assertEquals(1,db.queryForObject("""
                select count(*) from sc_note n
                join sc_evaluation e on e.id=n.c_evaluation
                join sc_absence a on a.c_inscription=n.c_inscription
                join sc_bulletin b on b.c_inscription=n.c_inscription and b.c_periode=e.c_periode
                join sc_ressource r on r.c_affectation=e.c_affectation
                where n.c_date_saisie is not null and n.c_commentaire='Bien' and n.c_valeur=12.3456
                and e.c_coefficient=1.1234 and a.c_date_saisie is not null and a.c_justification='Bus'
                and b.c_date_generation is null and b.c_appreciation='Bon' and b.c_statut='PUBLIE'
                and r.c_date_ajout is not null and r.c_fichier_url is null and r.c_type='SUPPORT'
                """,Integer.class));
        }
    }
}
