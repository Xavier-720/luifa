package com.luifa.store.auth;

import com.luifa.store.user.Role;
import com.luifa.store.user.User;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;

/**
 * DTOs (Data Transfer Objects) del login: son los "formularios" JSON que entran y salen de la API.
 * Se usan en lugar de exponer la entidad User directamente, para no filtrar datos sensibles
 * (como el hash de la contraseña) y poder validar lo que llega.
 * Las anotaciones (@NotBlank, @Size...) las revisa Spring cuando el controlador usa @Valid.
 */
public final class AuthDtos {

    private AuthDtos() {
    }

    /** Lo que envía el formulario de login. */
    public record LoginRequest(
            @NotBlank(message = "El email es obligatorio") String email,
            @NotBlank(message = "La contraseña es obligatoria") String password) {
    }

    /** Lo que envía el formulario de "cambiar contraseña". 72 es el máximo que soporta BCrypt. */
    public record ChangePasswordRequest(
            @NotBlank(message = "Ingresá tu contraseña actual") String currentPassword,
            @NotBlank(message = "Ingresá la nueva contraseña")
            @Size(min = 8, max = 72, message = "La nueva contraseña debe tener entre 8 y 72 caracteres")
            String newPassword) {
    }

    /** Datos públicos del usuario (sin contraseña). */
    public record UserDto(Long id, String email, String name, Role role) {
        public static UserDto from(User u) {
            return new UserDto(u.getId(), u.getEmail(), u.getName(), u.getRole());
        }
    }

    /** Respuesta de un login exitoso: el token JWT que el frontend guardará + los datos del usuario. */
    public record AuthResponse(String token, UserDto user) {
    }
}
