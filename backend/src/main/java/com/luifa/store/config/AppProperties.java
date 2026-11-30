package com.luifa.store.config;

import org.springframework.boot.context.properties.ConfigurationProperties;
import org.springframework.boot.context.properties.bind.DefaultValue;

import java.time.Duration;
import java.util.List;

/**
 * Configuración propia de la aplicación. Spring llena este objeto con lo que haya bajo la clave
 * "app:" de application.yml (que a su vez toma valores de variables de entorno como JWT_SECRET).
 * Así el resto del código lee la configuración con props.jwt().secret() en vez de andar
 * leyendo variables de entorno por todos lados.
 */
@ConfigurationProperties(prefix = "app")
public record AppProperties(
        @DefaultValue Jwt jwt,
        @DefaultValue Cors cors,
        @DefaultValue Admin admin,
        @DefaultValue Storage storage,
        boolean seedDemoData) {

    /** Firma de los tokens de login. "expiration" = cuánto dura una sesión (por defecto 8 horas). */
    public record Jwt(String secret, @DefaultValue("8h") Duration expiration) {
    }

    /** Páginas web (orígenes) autorizadas a llamar a esta API desde el navegador. */
    public record Cors(List<String> allowedOrigins) {
    }

    /** Credenciales del primer administrador, que se crea solo al arrancar si todavía no existe ninguno. */
    public record Admin(String email, String password) {
    }

    /** Dónde se guardan las fotos de los productos: un bucket público de Supabase Storage. */
    public record Storage(String supabaseUrl, String supabaseKey, @DefaultValue("imagenes") String bucket) {
    }
}
