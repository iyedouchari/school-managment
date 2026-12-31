package com.school.management.config;

import java.util.Map;
import org.springframework.context.ApplicationContextInitializer;
import org.springframework.context.ConfigurableApplicationContext;
import org.springframework.core.env.MapPropertySource;

/** Apply before datasource auto-configuration, including for externally selected profiles. */
public final class DatabaseFirstPolicy implements ApplicationContextInitializer<ConfigurableApplicationContext> {
    @Override
    public void initialize(ConfigurableApplicationContext context){
        var env=context.getEnvironment();
        String url=env.getProperty("spring.datasource.url","");
        boolean isolated=java.util.Arrays.equals(env.getActiveProfiles(),new String[]{"test"});
        if(isolated){
            if(!url.startsWith("jdbc:h2:mem:") && !(url.startsWith("jdbc:h2:file:") && url.contains(";IFEXISTS=TRUE")))
                throw new IllegalStateException("Expected an isolated H2 fixture");
        }else if(!url.startsWith("jdbc:oracle:")){
            throw new IllegalStateException("DB_URL must identify Oracle in the application profiles");
        }
        for(String property:new String[]{"spring.jpa.properties.hibernate.hbm2ddl.auto",
                "spring.jpa.properties.jakarta.persistence.schema-generation.database.action",
                "spring.jpa.properties.javax.persistence.schema-generation.database.action",
                "spring.jpa.properties.jakarta.persistence.schema-generation.scripts.action"}){
            if(env.containsProperty(property)) throw new IllegalStateException("Database First: "+property);
        }
        env.getPropertySources().addFirst(new MapPropertySource("manualSchema",Map.of(
            "spring.jpa.hibernate.ddl-auto","validate",
            "spring.jpa.generate-ddl",false,
            "spring.sql.init.mode","never",
            "spring.flyway.enabled",false,
            "spring.liquibase.enabled",false)));
    }
}
