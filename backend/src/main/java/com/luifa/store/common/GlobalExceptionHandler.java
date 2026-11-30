package com.luifa.store.common;

import lombok.extern.slf4j.Slf4j;
import org.springframework.dao.DataIntegrityViolationException;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.http.converter.HttpMessageNotReadableException;
import org.springframework.security.access.AccessDeniedException;
import org.springframework.security.core.AuthenticationException;
import org.springframework.web.ErrorResponse;
import org.springframework.web.bind.MethodArgumentNotValidException;
import org.springframework.web.bind.annotation.ExceptionHandler;
import org.springframework.web.bind.annotation.RestControllerAdvice;
import org.springframework.web.method.annotation.MethodArgumentTypeMismatchException;
import org.springframework.web.multipart.MaxUploadSizeExceededException;

import java.util.LinkedHashMap;
import java.util.Map;

/**
 * Red de seguridad de toda la API: cuando cualquier controlador o servicio lanza una excepción,
 * Spring busca acá un método @ExceptionHandler que la reciba y la convierta en una respuesta JSON
 * prolija (ver ApiError). Así el frontend nunca recibe páginas de error de Tomcat ni stack traces.
 */
@Slf4j                    // genera el objeto "log" para escribir en la consola
@RestControllerAdvice     // "consejo" que aplica a todos los @RestController
public class GlobalExceptionHandler {

    /** Algo no existe -> 404. */
    @ExceptionHandler(NotFoundException.class)
    public ResponseEntity<ApiError> notFound(NotFoundException ex) {
        return build(HttpStatus.NOT_FOUND, ex.getMessage());
    }

    /** Error de negocio -> el código HTTP que haya elegido quien lanzó la excepción. */
    @ExceptionHandler(BusinessException.class)
    public ResponseEntity<ApiError> business(BusinessException ex) {
        return build(ex.getStatus(), ex.getMessage());
    }

    /**
     * Falló una validación de @Valid (por ejemplo, un precio negativo o un nombre vacío).
     * Devuelve el primer mensaje como "message" y todos los errores por campo en "fieldErrors".
     */
    @ExceptionHandler(MethodArgumentNotValidException.class)
    public ResponseEntity<ApiError> invalidBody(MethodArgumentNotValidException ex) {
        Map<String, String> fields = new LinkedHashMap<>();
        ex.getBindingResult().getFieldErrors()
                .forEach(e -> fields.putIfAbsent(e.getField(), e.getDefaultMessage()));
        String first = fields.values().stream().findFirst().orElse("Revisá los datos ingresados");
        return ResponseEntity.badRequest().body(ApiError.of(400, first, fields));
    }

    /** El JSON enviado está mal formado, o un parámetro de la URL tiene el tipo incorrecto -> 400. */
    @ExceptionHandler({HttpMessageNotReadableException.class, MethodArgumentTypeMismatchException.class})
    public ResponseEntity<ApiError> unreadable(Exception ex) {
        return build(HttpStatus.BAD_REQUEST, "La solicitud no es válida");
    }

    /** Se subió una imagen más grande que el límite configurado -> 413. */
    @ExceptionHandler(MaxUploadSizeExceededException.class)
    public ResponseEntity<ApiError> tooLarge(MaxUploadSizeExceededException ex) {
        return build(HttpStatus.PAYLOAD_TOO_LARGE, "El archivo supera el tamaño máximo permitido (5 MB)");
    }

    /** La base de datos rechazó la operación (dato duplicado, clave foránea, etc.) -> 409. */
    @ExceptionHandler(DataIntegrityViolationException.class)
    public ResponseEntity<ApiError> integrity(DataIntegrityViolationException ex) {
        log.warn("Violación de integridad: {}", ex.getMostSpecificCause().getMessage());
        return build(HttpStatus.CONFLICT, "La operación entra en conflicto con datos existentes");
    }

    /**
     * Los errores de permisos (401/403) los resuelve Spring Security, no este handler.
     * Se vuelven a lanzar para que no los atrape el handler genérico de abajo y los convierta en un 500.
     */
    @ExceptionHandler({AccessDeniedException.class, AuthenticationException.class})
    public void security(Exception ex) throws Exception {
        throw ex;
    }

    /** Cualquier otra excepción que no haya sido prevista. */
    @ExceptionHandler(Exception.class)
    public ResponseEntity<ApiError> fallback(Exception ex) {
        // Los errores estándar de Spring MVC (ruta inexistente, método HTTP no permitido, etc.)
        // ya traen su código HTTP: se respeta y se traduce el mensaje.
        if (ex instanceof ErrorResponse er) {
            int code = er.getStatusCode().value();
            String msg = code == 404 ? "Recurso no encontrado"
                    : code == 405 ? "Método no permitido"
                    : "La solicitud no es válida";
            return ResponseEntity.status(er.getStatusCode()).body(ApiError.of(code, msg));
        }
        // Un error de programación o de infraestructura: se registra completo en el log del servidor
        // pero al cliente solo se le dice un mensaje genérico (nunca se filtran detalles internos).
        log.error("Error inesperado", ex);
        return build(HttpStatus.INTERNAL_SERVER_ERROR, "Ocurrió un error inesperado. Probá de nuevo más tarde.");
    }

    private static ResponseEntity<ApiError> build(HttpStatus status, String message) {
        return ResponseEntity.status(status).body(ApiError.of(status.value(), message));
    }
}
