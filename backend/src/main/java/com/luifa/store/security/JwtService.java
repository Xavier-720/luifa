package com.luifa.store.security;

import com.luifa.store.config.AppProperties;
import com.luifa.store.user.Role;
import com.luifa.store.user.User;
import io.jsonwebtoken.Claims;
import io.jsonwebtoken.JwtException;
import io.jsonwebtoken.Jwts;
import io.jsonwebtoken.security.Keys;
import org.springframework.stereotype.Service;

import javax.crypto.SecretKey;
import java.nio.charset.StandardCharsets;
import java.time.Duration;
import java.time.Instant;
import java.util.Date;
import java.util.Optional;

/**
 * Crea y valida los tokens JWT (JSON Web Token), que son la "credencial" que recibe el admin al
 * iniciar sesión. Un JWT es un texto con tres partes: datos del usuario (email, id, rol, vencimiento)
 * + una firma hecha con una clave secreta que solo conoce el servidor.
 * Si alguien modifica el token a mano, la firma deja de coincidir y se rechaza.
 * Así el servidor no necesita guardar sesiones: con ver el token ya sabe quién es y qué rol tiene.
 */
@Service   // Spring crea una única instancia y la inyecta donde se necesite
public class JwtService {

    private final SecretKey key;
    private final Duration expiration;

    public JwtService(AppProperties props) {
        String secret = props.jwt().secret();
        // Falla al arrancar (en vez de funcionar inseguro) si la clave falta o es corta.
        if (secret == null || secret.getBytes(StandardCharsets.UTF_8).length < 32) {
            throw new IllegalStateException(
                    "JWT_SECRET falta o es muy corto (mínimo 32 caracteres). Generá uno con: openssl rand -base64 48");
        }
        this.key = Keys.hmacShaKeyFor(secret.getBytes(StandardCharsets.UTF_8));
        this.expiration = props.jwt().expiration();
    }

    /** Genera el token para un usuario que acaba de iniciar sesión. */
    public String generate(User user) {
        Instant now = Instant.now();
        return Jwts.builder()
                .subject(user.getEmail())                       // "sub": a quién pertenece
                .claim("uid", user.getId())                     // datos extra que necesitamos después
                .claim("role", user.getRole().name())
                .issuedAt(Date.from(now))                       // cuándo se emitió
                .expiration(Date.from(now.plus(expiration)))    // cuándo vence
                .signWith(key)                                  // firma (HS256)
                .compact();
    }

    /** Devuelve el usuario si el token es auténtico y no venció; vacío en cualquier otro caso. */
    public Optional<UserPrincipal> parse(String token) {
        try {
            // verifyWith comprueba la firma; parseSignedClaims además rechaza tokens vencidos.
            Claims claims = Jwts.parser().verifyWith(key).build().parseSignedClaims(token).getPayload();
            Number uid = claims.get("uid", Number.class);
            String role = claims.get("role", String.class);
            if (uid == null || role == null) {
                return Optional.empty();
            }
            return Optional.of(new UserPrincipal(uid.longValue(), claims.getSubject(), Role.valueOf(role)));
        } catch (JwtException | IllegalArgumentException e) {
            return Optional.empty();   // token inválido, manipulado, vencido o con rol desconocido
        }
    }
}
