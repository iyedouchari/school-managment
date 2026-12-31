package com.school.management.integration;

import java.nio.file.Files;
import java.nio.file.Path;
import java.io.StringReader;
import java.sql.DriverManager;

final class UnifiedSchema {
    private UnifiedSchema() {}

    static void prepare(String url) {
        if(!url.startsWith("jdbc:h2:mem:")) throw new IllegalArgumentException("In-memory fixture only");
        try(var connection=DriverManager.getConnection(url,"sa","")){
            // H2 needs generated columns for Oracle expression indexes.
            String ddl=forH2(Files.readString(Path.of("../database/schema.sql")));
            org.h2.tools.RunScript.execute(connection,new StringReader(ddl));
        } catch(Exception ex){
            throw new IllegalStateException("Invalid database/schema.sql fixture",ex);
        }
    }

    static void withAdministrator(String url,org.springframework.core.env.Environment env){
        prepare(url);
        try(var connection=DriverManager.getConnection(url,"sa","")){
            addAdministrator(connection,env.getRequiredProperty("school.email"),
                env.getRequiredProperty("school.password"),"Integration","Locale");
        } catch(java.sql.SQLException ex){
            throw new IllegalStateException("Isolated fixture account failed",ex);
        }
    }

    private static void addAdministrator(java.sql.Connection db,String email,String password,
                                          String given,String family)throws java.sql.SQLException{
        try(var insert=db.prepareStatement("""
            insert into utilisateur(email,password_hash,role,actif,prenom,nom)
            values (?,?,'ADMIN','O',?,?)
            """)){
            insert.setString(1,email);
            insert.setString(2,new org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder().encode(password));
            insert.setString(3,given);
            insert.setString(4,family);
            insert.executeUpdate();
        }
    }

    static String forH2(String sql){
        return sql
                .replaceAll("(?s)CREATE UNIQUE INDEX UQ_INSCRIPTION_ACTIVE.*?;", """
                    ALTER TABLE INSCRIPTION ADD ACTIVE_ELEVE NUMBER GENERATED ALWAYS AS
                        (CASE WHEN STATUT='ACTIVE' THEN ELEVE_ID END);
                    ALTER TABLE INSCRIPTION ADD ACTIVE_ANNEE NUMBER GENERATED ALWAYS AS
                        (CASE WHEN STATUT='ACTIVE' THEN ANNEE_SCOLAIRE_ID END);
                    CREATE UNIQUE INDEX UQ_INSCRIPTION_ACTIVE ON INSCRIPTION(ACTIVE_ELEVE,ACTIVE_ANNEE);
                    """)
                .replaceAll("CREATE UNIQUE INDEX UQ_ANNEE_COURANTE.*?;", """
                    ALTER TABLE ANNEESCOLAIRE ADD COURANTE NUMBER GENERATED ALWAYS AS
                        (CASE WHEN ACTIF='O' THEN 1 END);
                    CREATE UNIQUE INDEX UQ_ANNEE_COURANTE ON ANNEESCOLAIRE(COURANTE);
                    """);
    }
}
