package com.luifa.store.security;

import com.luifa.store.config.AppProperties;
import com.luifa.store.user.Role;
import com.luifa.store.user.User;
import org.junit.jupiter.api.Test;

import java.time.Duration;

import static org.junit.jupiter.api.Assertions.*;

/** Pruebas de JwtService: que los tokens se generen, se lean bien y rechacen lo inválido. */
class JwtServiceTest {

    /** Arma un JwtService con una clave dada (solo se completa la parte "jwt" de la configuración). */
    private static JwtService service(String secret) {
        return new JwtService(new AppProperties(
                new AppProperties.Jwt(secret, Duration.ofHours(1)), null, null, null, false));
    }

    private static User admin() {
        User u = new User();
        u.setId(7L);
        u.setEmail("admin@luifa.local");
        u.setRole(Role.ADMIN);
        return u;
    }

    @Test
    void generatedTokenCanBeParsed() {
        // Un token recién generado debe devolver el mismo usuario, email y rol.
        JwtService jwt = service("a-secret-with-more-than-32-characters!!");
        UserPrincipal principal = jwt.parse(jwt.generate(admin())).orElseThrow();
        assertEquals(7L, principal.id());
        assertEquals("admin@luifa.local", principal.email());
        assertEquals(Role.ADMIN, principal.role());
    }

    @Test
    void tamperedOrForeignTokensAreRejected() {
        // Un texto cualquiera, o un token firmado con OTRA clave, no deben aceptarse.
        JwtService jwt = service("a-secret-with-more-than-32-characters!!");
        JwtService other = service("another-secret-with-more-than-32-chars!!");
        assertTrue(jwt.parse("esto.no.es-un-token").isEmpty());
        assertTrue(jwt.parse(other.generate(admin())).isEmpty());
    }

    @Test
    void shortSecretFailsFast() {
        // Una clave de menos de 32 caracteres es insegura: el servidor debe negarse a arrancar.
        assertThrows(IllegalStateException.class, () -> service("corto"));
    }
}
