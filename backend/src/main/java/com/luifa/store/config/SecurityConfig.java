package com.luifa.store.config;

import com.luifa.store.security.JwtAuthenticationFilter;
import com.luifa.store.security.JwtService;
import com.luifa.store.security.RateLimitFilter;
import jakarta.servlet.http.HttpServletResponse;
import lombok.RequiredArgsConstructor;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.http.HttpMethod;
import org.springframework.security.config.Customizer;
import org.springframework.security.config.annotation.web.builders.HttpSecurity;
import org.springframework.security.config.annotation.web.configurers.AbstractHttpConfigurer;
import org.springframework.security.config.http.SessionCreationPolicy;
import org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.security.web.SecurityFilterChain;
import org.springframework.security.web.authentication.UsernamePasswordAuthenticationFilter;
import org.springframework.web.cors.CorsConfiguration;
import org.springframework.web.cors.CorsConfigurationSource;
import org.springframework.web.cors.UrlBasedCorsConfigurationSource;

import java.io.IOException;
import java.util.List;

/**
 * Reglas de seguridad de toda la API: quién puede llamar a qué.
 * Resumen de la política:
 *   - Público (sin login):  ver el catálogo y las Mystery Box, crear un pedido, iniciar sesión.
 *   - Solo ADMIN:           todo lo que empieza con /api/admin/**
 *   - Con login (cualquiera): el resto (por ejemplo /api/auth/me).
 */
@Configuration   // clase que declara "beans" (objetos) de configuración para Spring
@RequiredArgsConstructor
public class SecurityConfig {

    private final AppProperties props;
    private final JwtService jwtService;

    /** La "cadena de filtros" de Spring Security: define las reglas de acceso. */
    @Bean
    public SecurityFilterChain filterChain(HttpSecurity http) throws Exception {
        // Los filtros propios se crean con "new" (y no como @Bean) para que Spring Boot
        // no los registre una segunda vez por su cuenta como filtros de servlet.
        http
                // CSRF protege formularios con cookies de sesión. Acá no hay cookies (el token viaja en
                // un header), así que no aplica y se desactiva.
                .csrf(AbstractHttpConfigurer::disable)
                .cors(Customizer.withDefaults())   // usa el bean corsConfigurationSource() de abajo
                // STATELESS: el servidor no guarda sesiones; cada petición trae su propio token.
                .sessionManagement(s -> s.sessionCreationPolicy(SessionCreationPolicy.STATELESS))
                .authorizeHttpRequests(auth -> auth
                        .requestMatchers(HttpMethod.GET, "/api/products", "/api/mystery-boxes", "/api/content").permitAll()
                        .requestMatchers(HttpMethod.POST, "/api/auth/login", "/api/orders").permitAll()
                        .requestMatchers("/actuator/health", "/actuator/health/**").permitAll()  // chequeo de Render
                        .requestMatchers("/api/admin/**").hasRole("ADMIN")
                        .anyRequest().authenticated())   // cualquier otra ruta exige estar logueado
                // Qué responder cuando falta el login (401) o el rol no alcanza (403): JSON, no HTML.
                .exceptionHandling(e -> e
                        .authenticationEntryPoint((req, res, ex) ->
                                writeError(res, 401, "Necesitás iniciar sesión"))
                        .accessDeniedHandler((req, res, ex) ->
                                writeError(res, 403, "No tenés permisos para realizar esta acción")))
                // Orden de los filtros: primero el límite de pedidos por IP, después la lectura del token.
                .addFilterBefore(new RateLimitFilter(), UsernamePasswordAuthenticationFilter.class)
                .addFilterBefore(new JwtAuthenticationFilter(jwtService), UsernamePasswordAuthenticationFilter.class);
        return http.build();
    }

    /** BCrypt: algoritmo para guardar contraseñas de forma segura (hash con "sal", lento a propósito). */
    @Bean
    public PasswordEncoder passwordEncoder() {
        return new BCryptPasswordEncoder();
    }

    /**
     * CORS: por defecto un navegador bloquea que una web (la tienda en Netlify) llame a una API que está en
     * otro dominio (Render). Acá se autoriza únicamente a los dominios listados en CORS_ALLOWED_ORIGINS.
     */
    @Bean
    public CorsConfigurationSource corsConfigurationSource() {
        List<String> origins = props.cors().allowedOrigins().stream()
                .map(String::trim)
                .filter(o -> !o.isEmpty())
                .map(o -> o.replaceAll("/+$", ""))   // tolera "https://sitio.com/" con barra final
                .toList();

        CorsConfiguration config = new CorsConfiguration();
        config.setAllowedOrigins(origins);
        config.setAllowedMethods(List.of("GET", "POST", "PUT", "PATCH", "DELETE", "OPTIONS"));
        config.setAllowedHeaders(List.of("Authorization", "Content-Type"));
        config.setMaxAge(3600L);   // el navegador puede recordar este permiso 1 hora

        UrlBasedCorsConfigurationSource source = new UrlBasedCorsConfigurationSource();
        source.registerCorsConfiguration("/api/**", config);
        return source;
    }

    /** Escribe a mano una respuesta de error JSON (los filtros de seguridad actúan antes que los controladores). */
    private static void writeError(HttpServletResponse res, int status, String message) throws IOException {
        res.setStatus(status);
        res.setContentType("application/json;charset=UTF-8");
        res.getWriter().write("{\"status\":" + status + ",\"message\":\"" + message + "\"}");
    }
}
