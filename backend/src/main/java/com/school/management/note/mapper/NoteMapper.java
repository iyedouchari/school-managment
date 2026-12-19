package com.school.management.note.mapper;

import com.school.management.common.mapper.DtoMapper;
import com.school.management.note.dto.NoteDto;
import com.school.management.note.entity.Note;
import org.springframework.stereotype.Component;

@Component
public class NoteMapper implements DtoMapper<Note,NoteDto> {
    public Note toEntity(NoteDto input) {
        var entity=new Note();
        entity.evaluation = input.evaluation();
        entity.inscription = input.inscription();
        entity.valeur = input.valeur();
        entity.commentaire = input.commentaire();
        return entity;
    }

    public NoteDto toDto(Note entity) {
        return new NoteDto(entity.id, entity.evaluation, entity.inscription, entity.valeur, entity.commentaire);
    }
}
