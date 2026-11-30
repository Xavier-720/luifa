package com.luifa.store.common;

/**
 * Se lanza cuando se busca algo que no existe (un producto, un pedido...).
 * GlobalExceptionHandler la convierte en una respuesta HTTP 404.
 */
public class NotFoundException extends RuntimeException {

    public NotFoundException(String message) {
        super(message);
    }
}
