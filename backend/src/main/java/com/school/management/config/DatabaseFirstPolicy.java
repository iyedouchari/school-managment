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
