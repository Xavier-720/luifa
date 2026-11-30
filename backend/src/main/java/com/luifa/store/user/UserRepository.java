package com.luifa.store.user;

import org.springframework.data.jpa.repository.JpaRepository;

import java.util.Optional;

/**
 * Acceso a la tabla "users". Es solo una interfaz: Spring Data JPA genera la implementación.
 * JpaRepository ya trae save(), findById(), findAll(), delete(), count()...
 * Y los métodos cuyo nombre sigue una convención (findByEmail, existsByRole) se convierten
 * automáticamente en consultas SQL.
 */
public interface UserRepository extends JpaRepository<User, Long> {

    /** SELECT * FROM users WHERE email = ? */
    Optional<User> findByEmail(String email);

    /** Dice si ya hay al menos un usuario con ese rol (se usa para crear el primer admin). */
    boolean existsByRole(Role role);
}
