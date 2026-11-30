package com.luifa.store.auth;

import com.luifa.store.auth.AuthDtos.AuthResponse;
import com.luifa.store.auth.AuthDtos.ChangePasswordRequest;
import com.luifa.store.auth.AuthDtos.LoginRequest;
import com.luifa.store.auth.AuthDtos.UserDto;
import com.luifa.store.security.ClientIp;
import com.luifa.store.security.UserPrincipal;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

/**
 * Endpoints HTTP de autenticación (todos bajo /api/auth).
 * Un controlador solo recibe la petición, valida y delega el trabajo real en un servicio.
 *
 * @RestController: cada método devuelve datos (JSON), no páginas HTML.
 * @RequestMapping: prefijo de URL de todos los métodos de la clase.
 */
@RestController
@RequestMapping("/api/auth")
@RequiredArgsConstructor
public class AuthController {

    private final AuthService authService;

    /**
     * POST /api/auth/login   (público)
     * @RequestBody: toma el JSON del cuerpo y lo convierte en LoginRequest.
     * @Valid: antes de entrar al método, comprueba las reglas de validación del DTO.
     */
    @PostMapping("/login")
    public AuthResponse login(@Valid @RequestBody LoginRequest request, HttpServletRequest http) {
        return authService.login(request, ClientIp.resolve(http));
    }

    /** GET /api/auth/me   (requiere token). @AuthenticationPrincipal entrega al usuario del token. */
    @GetMapping("/me")
    public UserDto me(@AuthenticationPrincipal UserPrincipal principal) {
        return authService.me(principal.id());
    }

    /** POST /api/auth/change-password   (requiere token). Responde 204 "sin contenido" si salió bien. */
    @PostMapping("/change-password")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void changePassword(@AuthenticationPrincipal UserPrincipal principal,
                               @Valid @RequestBody ChangePasswordRequest request) {
        authService.changePassword(principal.id(), request);
    }
}
