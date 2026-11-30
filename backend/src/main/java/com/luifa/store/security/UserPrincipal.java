package com.luifa.store.security;

import com.luifa.store.user.Role;

/**
 * Quién está haciendo la petición actual. Se arma a partir del token JWT en cada request
 * (sin consultar la base) y los controladores lo reciben con @AuthenticationPrincipal.
 */
public record UserPrincipal(long id, String email, Role role) {
}
