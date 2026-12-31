package com.school.management.auth.controller;

import com.school.management.auth.service.AuthService;
import org.springframework.web.bind.annotation.*;
import java.util.Map;

@RestControllerAdvice(assignableTypes={AccountController.class,AuthController.class})
@org.springframework.core.annotation.Order(0)
public class LoginErrors {
    @ExceptionHandler(org.springframework.security.authentication.BadCredentialsException.class)
    @ResponseStatus(org.springframework.http.HttpStatus.UNAUTHORIZED)
    public Map<String,String> invalid(){
        return Map.of("message","Adresse e-mail ou mot de passe incorrect.");
    }

    @ExceptionHandler(AuthService.LoginDenied.class)
    @ResponseStatus(org.springframework.http.HttpStatus.FORBIDDEN)
    public Map<String,String> denied(AuthService.LoginDenied error){
        String message=switch(error.status){
            case "EN_ATTENTE" -> "Votre compte est en cours de validation par l'administration. Veuillez patienter.";
            case "REFUSE" -> "Votre demande d'inscription a été refusée. Veuillez contacter l'administration.";
            default -> "Votre compte est désactivé. Veuillez contacter l'administration.";
        };
        return Map.of("message",message);
    }
}
