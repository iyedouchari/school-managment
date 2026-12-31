package com.school.management.integration;

import org.junit.jupiter.api.Test;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.jdbc.datasource.DriverManagerDataSource;
import org.springframework.dao.DataIntegrityViolationException;
import static org.junit.jupiter.api.Assertions.*;

class SchemaContractTest {
    @Test void missingMappingStopsHibernateBeforeAnySchemaRepair(){
        var url="jdbc:h2:mem:negative;MODE=Oracle;DB_CLOSE_DELAY=-1";
        UnifiedSchema.prepare(url);
        var source=new DriverManagerDataSource(url,"sa","");
        var jdbc=new JdbcTemplate(source);
        jdbc.execute("alter table ressource rename column fichier to missing_pdf");
        var factory=new org.springframework.orm.jpa.LocalContainerEntityManagerFactoryBean();
        factory.setDataSource(source);
        factory.setJpaVendorAdapter(new org.springframework.orm.jpa.vendor.HibernateJpaVendorAdapter());
        factory.setPackagesToScan("com.school.management");
        factory.setJpaPropertyMap(java.util.Map.of("hibernate.hbm2ddl.auto","validate"));
        var failure=assertThrows(jakarta.persistence.PersistenceException.class,factory::afterPropertiesSet);
        assertTrue(failure.getMessage().toLowerCase(java.util.Locale.ROOT).contains("fichier"));
        assertEquals(0,jdbc.queryForObject("select count(*) from information_schema.columns where table_name='RESSOURCE' and column_name='FICHIER'",Integer.class));
    }

    @Test void normalProfilesRejectFileOrMemoryFallback(){
        try(var ctx=new org.springframework.context.support.GenericApplicationContext()){
            ctx.getEnvironment().setActiveProfiles("dev");
            ctx.getEnvironment().getPropertySources().addFirst(new org.springframework.core.env.MapPropertySource(
                "local",java.util.Map.of("spring.datasource.url","jdbc:h2:mem:forbidden")));
            assertThrows(IllegalStateException.class,()->new com.school.management.config.DatabaseFirstPolicy().initialize(ctx));
        }
    }

    @Test void databaseFirstWinsOverExternalDdlFlags(){
        try(var context=new org.springframework.context.support.GenericApplicationContext()){
            var env=context.getEnvironment();
            env.getPropertySources().addFirst(new org.springframework.core.env.MapPropertySource("unsafe",
                java.util.Map.of("spring.datasource.url","jdbc:oracle:thin:@//127.0.0.1:1521/isolated","spring.jpa.hibernate.ddl-auto","create-drop","spring.flyway.enabled","true",
                    "spring.sql.init.mode","always","spring.jpa.generate-ddl","true")));
            new com.school.management.config.DatabaseFirstPolicy().initialize(context);
            assertEquals("validate",env.getProperty("spring.jpa.hibernate.ddl-auto"));
            assertEquals("never",env.getProperty("spring.sql.init.mode"));
            assertFalse(env.getProperty("spring.flyway.enabled",Boolean.class));
            assertFalse(env.getProperty("spring.jpa.generate-ddl",Boolean.class));
        }
    }

    @Test void reopenPreinstalledSchemaWithoutReplayingDdl() throws Exception {
        var folder=java.nio.file.Files.createTempDirectory("school-persistence-");
        var file=folder.resolve("control");
        String url="jdbc:h2:file:"+file.toString().replace((char)92,'/')+";MODE=Oracle";
        try {
            try(var con=java.sql.DriverManager.getConnection(url,"sa","")){
                var ddl=java.nio.file.Files.readString(java.nio.file.Path.of("../database/schema.sql"));
                org.h2.tools.RunScript.execute(con,new java.io.StringReader(UnifiedSchema.forH2(ddl)));
                con.createStatement().executeUpdate("insert into niveau(nom) values ('Durable')");
            }
            try(var reopened=java.sql.DriverManager.getConnection(url+";IFEXISTS=TRUE","sa","");
                var result=reopened.createStatement().executeQuery("select nom from niveau")){
                assertTrue(result.next());
                assertEquals("Durable",result.getString(1));
                assertFalse(result.next());
            }
        } finally {
            java.nio.file.Files.deleteIfExists(folder.resolve("control.mv.db"));
            java.nio.file.Files.deleteIfExists(folder.resolve("control.trace.db"));
            java.nio.file.Files.deleteIfExists(folder);
        }
    }

    @Test void oracleReferenceConstraintsAreEnforcedInTheAdaptedFixture(){
        var url="jdbc:h2:mem:reference;MODE=Oracle;DB_CLOSE_DELAY=-1";
        UnifiedSchema.prepare(url);
        var db=new JdbcTemplate(new DriverManagerDataSource(url,"sa",""));
        db.update("insert into anneescolaire(libelle,date_debut,date_fin,actif) values ('A',date '2026-01-01',date '2026-12-31','O')");
        assertThrows(DataIntegrityViolationException.class,()->db.update(
            "insert into anneescolaire(libelle,date_debut,date_fin,actif) values ('B',date '2027-01-01',date '2027-12-31','O')"));
        assertThrows(DataIntegrityViolationException.class,()->db.update(
            "insert into classe(annee_id,niveau_id,nom) values (1,99,'Orphan')"));
        assertThrows(DataIntegrityViolationException.class,()->db.update("insert into write_lock(id) values (2)"));
        assertEquals(1,db.queryForObject("select count(*) from write_lock",Integer.class));
        assertEquals(1,db.queryForObject("select count(*) from anneescolaire",Integer.class));
        assertEquals(0,db.queryForObject("select count(*) from classe",Integer.class));
    }
}
