package com.luifa.store.common;

import com.fasterxml.jackson.annotation.JsonInclude;

import java.time.Instant;
import java.util.Map;

/**
 * Formato único de todos los errores que devuelve la API:
 *   { "timestamp": "...", "status": 400, "message": "Texto para mostrar", "fieldErrors": { "campo": "motivo" } }
 * El frontend solo lee "message" para mostrárselo al usuario.
 * "fieldErrors" aparece únicamente cuando falló la validación de un formulario.
 *
 * Es un "record": una clase inmutable que Java arma sola (constructor, getters, equals...).
 */
@JsonInclude(JsonInclude.Include.NON_NULL)   // si fieldErrors es null, no se incluye en el JSON
public record ApiError(Instant timestamp, int status, String message, Map<String, String> fieldErrors) {

    public static ApiError of(int status, String message) {
        return new ApiError(Instant.now(), status, message, null);
    }

    public static ApiError of(int status, String message, Map<String, String> fieldErrors) {
        return new ApiError(Instant.now(), status, message, fieldErrors);
    }
}
