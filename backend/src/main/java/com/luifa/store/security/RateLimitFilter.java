package com.luifa.store.security;

import jakarta.servlet.FilterChain;
import jakarta.servlet.ServletException;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
import org.springframework.web.filter.OncePerRequestFilter;

import java.io.IOException;
import java.util.Map;
import java.util.concurrent.ConcurrentHashMap;

/**
 * Freno anti-abuso: cada IP puede hacer como máximo 30 POST por minuto a los endpoints públicos
 * (login y creación de pedidos). Evita que un bot llene la base de pedidos falsos o pruebe contraseñas
 * a lo loco. Los contadores viven en memoria: alcanza para una sola instancia del servidor.
 */
public class RateLimitFilter extends OncePerRequestFilter {

    private static final int MAX_REQUESTS = 30;
    private static final long WINDOW_MS = 60_000;          // ventana de 1 minuto
    private static final int CLEANUP_THRESHOLD = 10_000;   // limpia contadores viejos si el mapa crece demasiado

    /** Cuántas peticiones hizo una IP desde que empezó su ventana actual. */
    private static final class Window {
        final long start;
        int count;

        Window(long start, int count) {
            this.start = start;
            this.count = count;
        }
    }

    // ConcurrentHashMap: seguro cuando varias peticiones llegan al mismo tiempo (cada una en su hilo).
    private final Map<String, Window> windows = new ConcurrentHashMap<>();

    /** Solo se controlan los POST a /api/ que no sean del panel admin (esos ya exigen estar logueado). */
    @Override
    protected boolean shouldNotFilter(HttpServletRequest request) {
        String uri = request.getRequestURI();
        return !"POST".equals(request.getMethod())
                || !uri.startsWith("/api/")
                || uri.startsWith("/api/admin/");
    }

    @Override
    protected void doFilterInternal(HttpServletRequest request, HttpServletResponse response, FilterChain chain)
            throws ServletException, IOException {
        long now = System.currentTimeMillis();
        String ip = ClientIp.resolve(request);

        // Si la ventana de esta IP venció, empieza una nueva; si no, suma 1 al contador.
        Window window = windows.compute(ip, (key, old) -> {
            if (old == null || now - old.start >= WINDOW_MS) {
                return new Window(now, 1);
            }
            old.count++;
            return old;
        });

        if (windows.size() > CLEANUP_THRESHOLD) {
            windows.values().removeIf(w -> now - w.start >= WINDOW_MS);
        }

        if (window.count > MAX_REQUESTS) {
            response.setStatus(429);                 // 429 = Too Many Requests
            response.setHeader("Retry-After", "60");
            response.setContentType("application/json;charset=UTF-8");
            response.getWriter().write(
                    "{\"status\":429,\"message\":\"Demasiadas solicitudes. Probá de nuevo en un minuto.\"}");
            return;                                  // corta acá: la petición no llega al controlador
        }
        chain.doFilter(request, response);
    }
}
