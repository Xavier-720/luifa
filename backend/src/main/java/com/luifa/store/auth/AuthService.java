package com.luifa.store.auth;

import com.luifa.store.auth.AuthDtos.AuthResponse;
import com.luifa.store.auth.AuthDtos.ChangePasswordRequest;
import com.luifa.store.auth.AuthDtos.LoginRequest;
import com.luifa.store.auth.AuthDtos.UserDto;
import com.luifa.store.common.BusinessException;
import com.luifa.store.common.NotFoundException;
import com.luifa.store.security.JwtService;
import com.luifa.store.user.User;
import com.luifa.store.user.UserRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.Locale;

/**
 * Lógica de autenticación: iniciar sesión, ver el usuario actual y cambiar la contraseña.
 *
 * @Service: clase de "lógica de negocio" (Spring la crea una vez y la inyecta donde se pida).
 * @RequiredArgsConstructor (Lombok): arma un constructor con todos los campos final; Spring lo usa para
 *   inyectar las dependencias ("inyección de dependencias": uno declara qué necesita y Spring lo entrega).
 * @Transactional: todo el método corre dentro de una transacción de base de datos
 *   (o se guarda todo, o si hay un error no se guarda nada).
 */
@Service
@RequiredArgsConstructor
public class AuthService {

    private final UserRepository users;
    private final PasswordEncoder passwordEncoder;   // BCrypt: compara contraseñas contra su hash
    private final JwtService jwtService;
    private final LoginAttemptService loginAttempts;

    /** Verifica email y contraseña. Si son correctos devuelve el token JWT; si no, lanza un error 401. */
    @Transactional(readOnly = true)   // readOnly: solo lee, la base puede optimizarlo
    public AuthResponse login(LoginRequest req, String clientIp) {
        String email = req.email().trim().toLowerCase(Locale.ROOT);
        String attemptKey = email + "|" + clientIp;

        // 1) ¿Este par email+IP está bloqueado por demasiados intentos?
        if (loginAttempts.isBlocked(attemptKey)) {
            throw new BusinessException(HttpStatus.TOO_MANY_REQUESTS,
                    "Demasiados intentos fallidos. Probá de nuevo en unos minutos.");
        }

        // 2) Busca el usuario, exige que esté habilitado y compara la contraseña con el hash guardado.
        User user = users.findByEmail(email)
                .filter(User::isEnabled)
                .filter(u -> passwordEncoder.matches(req.password(), u.getPasswordHash()))
                .orElse(null);

        // 3) Mensaje genérico a propósito: no revela si lo que falló fue el email o la contraseña.
        if (user == null) {
            loginAttempts.failed(attemptKey);
            throw new BusinessException(HttpStatus.UNAUTHORIZED, "Email o contraseña incorrectos");
        }
        loginAttempts.succeeded(attemptKey);
        return new AuthResponse(jwtService.generate(user), UserDto.from(user));
    }

    /** Datos del usuario que hizo la petición (el frontend lo usa para restaurar la sesión al recargar). */
    @Transactional(readOnly = true)
    public UserDto me(long userId) {
        return UserDto.from(findUser(userId));
    }

    /** Cambia la contraseña, exigiendo la actual como confirmación. */
    @Transactional
    public void changePassword(long userId, ChangePasswordRequest req) {
        User user = findUser(userId);
        if (!passwordEncoder.matches(req.currentPassword(), user.getPasswordHash())) {
            throw new BusinessException(HttpStatus.BAD_REQUEST, "La contraseña actual es incorrecta");
        }
        // No hace falta llamar a save(): al terminar la transacción JPA detecta que la entidad cambió y la actualiza.
        user.setPasswordHash(passwordEncoder.encode(req.newPassword()));
    }

    private User findUser(long userId) {
        return users.findById(userId).orElseThrow(() -> new NotFoundException("Usuario no encontrado"));
    }
}
