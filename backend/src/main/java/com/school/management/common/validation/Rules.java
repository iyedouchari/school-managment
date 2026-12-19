package com.school.management.common.validation;

import org.springframework.http.HttpStatus;
import org.springframework.web.server.ResponseStatusException;

public final class Rules {
    private Rules() {}
    public static void require(boolean ok){
        if(!ok) throw new ResponseStatusException(HttpStatus.BAD_REQUEST);
    }
    public static void allow(boolean ok){
        if(!ok) throw new ResponseStatusException(HttpStatus.FORBIDDEN);
    }
}
