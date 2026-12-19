package com.school.management.note.controller;

import com.school.management.auth.service.AuthService;
import com.school.management.common.controller.CrudController;
import com.school.management.note.dto.NoteDto;
import com.school.management.note.entity.Note;
import com.school.management.note.service.NoteService;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/v1/notes")
public class NoteController extends CrudController<Note,NoteDto> {
    public NoteController(AuthService accounts,NoteService service){
        super(accounts,service);
    }
}
