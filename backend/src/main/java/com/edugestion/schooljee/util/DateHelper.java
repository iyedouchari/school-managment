package com.edugestion.schooljee.util;

import com.edugestion.schooljee.config.ApiException;
import org.springframework.http.HttpStatus;
import java.time.LocalDate;
import java.time.LocalDateTime;
import java.time.format.DateTimeFormatter;
import java.time.format.DateTimeParseException;

public final class DateHelper {

    public static final DateTimeFormatter FR_DATE = DateTimeFormatter.ofPattern("dd/MM/yyyy");
    public static final DateTimeFormatter FR_DATE_TIME = DateTimeFormatter.ofPattern("dd/MM/yyyy HH:mm");

    private DateHelper() {}

    public static LocalDate parseDate(String raw, String fieldLabel) {
        if (raw == null || raw.isBlank() || "—".equals(raw.trim())) {
            return null;
        }
        String trimmed = raw.trim();
        try {
            if (trimmed.contains("/")) {
                return LocalDate.parse(trimmed, FR_DATE);
            }
            return LocalDate.parse(trimmed);
        } catch (DateTimeParseException ex) {
            throw new ApiException(
                HttpStatus.BAD_REQUEST,
                "Format de date invalide pour " + fieldLabel + " (attendu JJ/MM/AAAA ou AAAA-MM-JJ)."
            );
        }
    }

    public static String formatDateFr(LocalDate date) {
        return date != null ? date.format(FR_DATE) : "—";
    }

    public static String formatDateTimeFr(LocalDateTime dateTime) {
        return dateTime != null ? dateTime.format(FR_DATE_TIME) : "—";
    }
}
