package com.edugestion.schooljee.config;

import jakarta.servlet.http.HttpServletRequest;
import org.springframework.dao.DataAccessException;
import org.springframework.dao.DataAccessResourceFailureException;
import org.springframework.dao.DataIntegrityViolationException;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.jdbc.CannotGetJdbcConnectionException;
import org.springframework.security.access.AccessDeniedException;
import org.springframework.security.authentication.BadCredentialsException;
import org.springframework.security.authentication.DisabledException;
import org.springframework.security.authentication.InternalAuthenticationServiceException;
import org.springframework.transaction.CannotCreateTransactionException;
import org.springframework.validation.FieldError;
import org.springframework.web.bind.MethodArgumentNotValidException;
import org.springframework.web.bind.annotation.ExceptionHandler;
import org.springframework.web.bind.annotation.RestControllerAdvice;
import java.sql.SQLException;
import java.time.Instant;
import java.util.LinkedHashMap;
import java.util.Map;
import java.util.stream.Collectors;

@RestControllerAdvice
public class GlobalExceptionHandler {

    @ExceptionHandler(ApiException.class)
    public ResponseEntity<Map<String, Object>> handleApiException(
        ApiException ex,
        HttpServletRequest request
    ) {
        return buildError(ex.getStatus(), ex.getMessage(), request.getRequestURI());
    }

    @ExceptionHandler(MethodArgumentNotValidException.class)
    public ResponseEntity<Map<String, Object>> handleValidation(
        MethodArgumentNotValidException ex,
        HttpServletRequest request
    ) {
        String message = ex.getBindingResult().getFieldErrors().stream()
            .map(FieldError::getDefaultMessage)
            .collect(Collectors.joining(" ; "));
        return buildError(HttpStatus.BAD_REQUEST, message, request.getRequestURI());
    }

    @ExceptionHandler(BadCredentialsException.class)
    public ResponseEntity<Map<String, Object>> handleBadCredentials(HttpServletRequest request) {
        return buildError(
            HttpStatus.UNAUTHORIZED,
            "Identifiants incorrects. Veuillez vérifier votre email et votre mot de passe.",
            request.getRequestURI()
        );
    }

    @ExceptionHandler(DisabledException.class)
    public ResponseEntity<Map<String, Object>> handleDisabled(HttpServletRequest request) {
        return buildError(
            HttpStatus.FORBIDDEN,
            "Votre compte est désactivé ou en attente de validation par la direction.",
            request.getRequestURI()
        );
    }

    @ExceptionHandler(AccessDeniedException.class)
    public ResponseEntity<Map<String, Object>> handleAccessDenied(HttpServletRequest request) {
        return buildError(
            HttpStatus.FORBIDDEN,
            "Accès non autorisé pour votre rôle.",
            request.getRequestURI()
        );
    }

    @ExceptionHandler(DataIntegrityViolationException.class)
    public ResponseEntity<Map<String, Object>> handleDataIntegrity(
        DataIntegrityViolationException ex,
        HttpServletRequest request
    ) {
        return buildError(
            HttpStatus.CONFLICT,
            "Opération refusée : contrainte d'intégrité ou doublon détecté en base de données.",
            request.getRequestURI()
        );
    }

    @ExceptionHandler({
        DataAccessResourceFailureException.class,
        CannotGetJdbcConnectionException.class,
        CannotCreateTransactionException.class,
        InternalAuthenticationServiceException.class
    })
    public ResponseEntity<Map<String, Object>> handleDatabaseUnavailable(
        Exception ex,
        HttpServletRequest request
    ) {
        if (ex instanceof InternalAuthenticationServiceException && !isDatabaseCause(ex)) {
            return buildError(
                HttpStatus.INTERNAL_SERVER_ERROR,
                ex.getMessage() != null ? ex.getMessage() : "Erreur interne d'authentification.",
                request.getRequestURI()
            );
        }
        return buildError(
            HttpStatus.SERVICE_UNAVAILABLE,
            "Connexion à la base de données impossible. Veuillez vérifier que Oracle est démarré.",
            request.getRequestURI()
        );
    }

    @ExceptionHandler(Exception.class)
    public ResponseEntity<Map<String, Object>> handleGeneric(
        Exception ex,
        HttpServletRequest request
    ) {
        if (isDatabaseCause(ex)) {
            return buildError(
                HttpStatus.SERVICE_UNAVAILABLE,
                "Connexion à la base de données impossible. Veuillez vérifier que Oracle est démarré.",
                request.getRequestURI()
            );
        }
        return buildError(
            HttpStatus.INTERNAL_SERVER_ERROR,
            ex.getMessage() != null ? ex.getMessage() : "Erreur interne du serveur.",
            request.getRequestURI()
        );
    }

    private boolean isDatabaseCause(Throwable throwable) {
        Throwable cursor = throwable;
        while (cursor != null) {
            if (cursor instanceof DataAccessException || cursor instanceof SQLException) {
                return true;
            }
            cursor = cursor.getCause();
        }
        return false;
    }

    private ResponseEntity<Map<String, Object>> buildError(
        HttpStatus status,
        String message,
        String path
    ) {
        Map<String, Object> body = new LinkedHashMap<>();
        body.put("timestamp", Instant.now().toString());
        body.put("status", status.value());
        body.put("error", status.getReasonPhrase());
        body.put("message", message);
        body.put("path", path);
        return ResponseEntity.status(status).body(body);
    }
}
