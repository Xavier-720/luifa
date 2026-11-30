package com.luifa.store.security;

import jakarta.servlet.http.HttpServletRequest;

/** Utilidad para averiguar la IP real de quien hace la petición. */
public final class ClientIp {

    private ClientIp() {
    }

    /**
     * En producción la API está detrás de un proxy (Render), y la IP del visitante llega en el header
     * X-Forwarded-For. Ese header puede traer varias IPs separadas por coma: se usa la ÚLTIMA, que es la
     * que agrega el proxy de confianza (las anteriores las puede inventar el cliente para engañarnos).
     * Se usa para limitar intentos de login y la cantidad de pedidos por minuto.
     */
    public static String resolve(HttpServletRequest request) {
        String forwarded = request.getHeader("X-Forwarded-For");
        if (forwarded != null && !forwarded.isBlank()) {
            String last = forwarded.substring(forwarded.lastIndexOf(',') + 1).trim();
            if (!last.isEmpty()) {
                return last;
            }
        }
        return request.getRemoteAddr();   // sin proxy (desarrollo local): la IP directa
    }
}
