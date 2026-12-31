package com.school.management.common.service;

import com.school.management.common.repository.Catalog;
import com.school.management.eleve.entity.Eleve;
import com.school.management.enseignant.entity.Enseignant;
import java.time.LocalDate;
import java.util.HashSet;
import java.util.Locale;

import static com.school.management.common.validation.Rules.require;

public final class Matricule {
    private Matricule() {}

    // Called inside the catalog write lock shared by both types of dossier.
    public static String assign(Catalog db, String prefix, Long userId, String previous, String supplied) {
        if (previous != null && (supplied == null || supplied.isBlank() || previous.equals(supplied))) {
            return previous;
        }
        var used = new HashSet<String>();
        for (var student : db.all(Eleve.class))
            used.add(student.matricule.toUpperCase(Locale.ROOT));
        for (var teacher : db.all(Enseignant.class))
            used.add(teacher.matricule.toUpperCase(Locale.ROOT));

        if (supplied != null && !supplied.isBlank()) {
            String number = supplied.strip().toUpperCase(Locale.ROOT);
            require(number.equalsIgnoreCase(previous) || !used.contains(number));
            return number;
        }
        String base = String.format(Locale.ROOT, "%s-%d-%04d", prefix, LocalDate.now().getYear(), userId);
        String number = base;
        for (int suffix = 2; used.contains(number); suffix++) {
            number = base + "-" + suffix;
        }
        return number;
    }
}
