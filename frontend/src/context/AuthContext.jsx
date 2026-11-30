import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { authApi } from '../api/endpoints';
import { onUnauthorized, tokenStore } from '../api/client';

// Contexto de la sesión del administrador. La tienda pública no necesita login: solo el panel admin.
const AuthContext = createContext(null);

/** Sesión del administrador (la tienda pública no necesita login). */
// Guarda quién inició sesión (user) y expone login() / logout().
export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);

  // Cierra la sesión: borra el token guardado y el usuario en memoria.
  const logout = useCallback(() => {
    tokenStore.clear();
    setUser(null);
  }, []);

  useEffect(() => {
    // Al cargar la página: (1) si el servidor responde 401 en cualquier llamada, se cierra la sesión;
    // (2) si había un token guardado de una visita anterior, se le pregunta al backend quién es (/api/auth/me) para restaurar la sesión.
    onUnauthorized(logout);
    if (!tokenStore.get()) return;
    authApi.me().then(setUser).catch(() => tokenStore.clear());
  }, [logout]);

  const value = useMemo(() => ({
    user,
    isAdmin: user?.role === 'ADMIN',
    // Inicia sesión: pide el token al backend y lo guarda. Solo deja entrar cuentas con rol ADMIN.
    login: async (email, password) => {
      const { token, user: u } = await authApi.login(email, password);
      if (u.role !== 'ADMIN') throw new Error('Esta cuenta no tiene acceso al panel');
      tokenStore.set(token);
      setUser(u);
      return u;
    },
    logout,
  }), [user, logout]);

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

// Atajo:  const { isAdmin, login, logout } = useAuth();
export const useAuth = () => useContext(AuthContext);
