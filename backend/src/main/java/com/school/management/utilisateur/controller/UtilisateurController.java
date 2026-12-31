package com.school.management.utilisateur.controller;

import com.school.management.auth.service.AuthService;
import com.school.management.common.controller.AcademicAdminController;
import com.school.management.utilisateur.dto.UtilisateurDto;
import com.school.management.utilisateur.entity.Utilisateur;
import com.school.management.utilisateur.service.UtilisateurService;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/v1/utilisateurs")
public class UtilisateurController extends AcademicAdminController<Utilisateur,UtilisateurDto> {
    public UtilisateurController(AuthService accounts,UtilisateurService service){
        super(accounts,service);
    }
}
