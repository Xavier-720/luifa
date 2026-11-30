package com.luifa.store.common;

import org.springframework.http.HttpStatus;

/**
 * Error "de negocio": algo que el usuario hizo mal o que no se puede hacer
 * (talle inválido, código repetido, contraseña incorrecta, etc.).
 * Lleva el código HTTP que corresponde (400, 401, 409...) y un mensaje legible,
 * que GlobalExceptionHandler devuelve tal cual al frontend.
 */
public class BusinessException extends RuntimeException {

    private final HttpStatus status;

    public BusinessException(HttpStatus status, String message) {
        super(message);
        this.status = status;
    }

    public HttpStatus getStatus() {
        return status;
    }
}
