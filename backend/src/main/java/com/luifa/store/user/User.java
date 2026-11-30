package com.luifa.store.user;

import jakarta.persistence.*;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

import java.time.Instant;

/**
 * Un usuario que puede entrar al panel de administración. Corresponde a la tabla "users".
 *
 * Anotaciones de JPA (la librería que conecta las clases Java con las tablas SQL):
 *   @Entity  -> esta clase representa una tabla.
 *   @Id      -> el campo es la clave primaria.
 *   @Column  -> personaliza la columna (nombre, si admite nulos, etc.).
 * Anotaciones de Lombok (generan código por nosotros):
 *   @Getter / @Setter  -> crean los métodos getX() / setX() de cada campo.
 *   @NoArgsConstructor -> crea el constructor vacío que JPA necesita.
 */
@Entity
@Table(name = "users")
@Getter
@Setter
@NoArgsConstructor
public class User {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)   // el id lo asigna la base (autoincremental)
    private Long id;

    /** Se guarda siempre en minúsculas y es único. */
    @Column(nullable = false, unique = true)
    private String email;

    /** La contraseña NUNCA se guarda en texto plano: solo el hash BCrypt. */
    @Column(name = "password_hash", nullable = false)
    private String passwordHash;

    @Column(nullable = false)
    private String name;

    @Enumerated(EnumType.STRING)   // se guarda como texto ("ADMIN"), no como número
    @Column(nullable = false)
    private Role role;

    /** Permite desactivar una cuenta sin borrarla. */
    @Column(nullable = false)
    private boolean enabled = true;

    @Column(name = "created_at", nullable = false, updatable = false)
    private Instant createdAt = Instant.now();
}
