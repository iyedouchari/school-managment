package com.school.management.config;

import java.util.*;

@org.springframework.context.annotation.Configuration
public class PersonalApiConfig implements org.springframework.web.servlet.config.annotation.WebMvcConfigurer {
    @Override
    public void addViewControllers(org.springframework.web.servlet.config.annotation.ViewControllerRegistry routes){
        // The client uses canonical collection URLs; keep the personal GET aliases.
        for(String path:List.of("seances","notes","absences","bulletins","ressources","evaluations","matieres","classes","affectations")){
            routes.addViewController("/api/v1/me/"+path).setViewName("forward:/api/v1/"+path);
        }
    }
}
