package com.luifa.store.auth;

import org.springframework.stereotype.Service;

import java.time.Duration;
import java.time.Instant;
import java.util.Map;
import java.util.concurrent.ConcurrentHashMap;

/**
 * Frena los ataques de fuerza bruta contra el login: después de 5 intentos fallidos con el mismo
 * email desde la misma IP, ese par queda bloqueado 15 minutos (aunque pruebe la contraseña correcta).
 * Se bloquea el par email+IP (y no solo el email) para que un atacante no pueda dejar afuera al
 * administrador real. Los contadores viven en memoria (alcanza para una sola instancia).
 */
@Service
public class LoginAttemptService {

    private static final int MAX_FAILURES = 5;
    private static final Duration LOCK_TIME = Duration.ofMinutes(15);
    private static final int CLEANUP_THRESHOLD = 10_000;

    /** Estado de un par email+IP: cuántos fallos lleva y hasta cuándo está bloqueado. */
    private static final class Attempt {
        int failures;
        Instant lockedUntil;
        Instant lastFailure = Instant.now();
    }

    private final Map<String, Attempt> attempts = new ConcurrentHashMap<>();

    /** ¿Está bloqueado ahora mismo este par? Si el bloqueo ya venció, lo borra y devuelve false. */
    public boolean isBlocked(String key) {
        Attempt a = attempts.get(key);
        if (a == null || a.lockedUntil == null) {
            return false;
        }
        if (Instant.now().isAfter(a.lockedUntil)) {
            attempts.remove(key);
            return false;
        }
        return true;
    }

    /** Registra un intento fallido; al llegar al máximo, bloquea. */
    public void failed(String key) {
        Instant now = Instant.now();
        attempts.compute(key, (k, a) -> {
            Attempt current = a == null ? new Attempt() : a;
            current.failures++;
            current.lastFailure = now;
            if (current.failures >= MAX_FAILURES) {
                current.lockedUntil = now.plus(LOCK_TIME);
            }
            return current;
        });
        // Mantenimiento: si el mapa crece demasiado, descarta los registros viejos.
        if (attempts.size() > CLEANUP_THRESHOLD) {
            attempts.values().removeIf(a -> a.lastFailure.isBefore(now.minus(LOCK_TIME)));
        }
    }

    /** Un login correcto borra el historial de fallos. */
    public void succeeded(String key) {
        attempts.remove(key);
    }
}
