import { useEffect, useRef, useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { useUI } from '../context/UIContext';

/** Ventana de acceso del administrador. Solo las cuentas con rol ADMIN pueden entrar. */
export default function AdminLogin() {
  const { login } = useAuth();
  const { loginOpen, setLoginOpen, setAdminOpen } = useUI();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [visible, setVisible] = useState(false);
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const emailRef = useRef(null);

  useEffect(() => {
    if (!loginOpen) return;
    setError('');
    const timer = setTimeout(() => emailRef.current?.focus(), 80);
    return () => clearTimeout(timer);
  }, [loginOpen]);

  const close = () => {
    setLoginOpen(false);
    setPassword('');
    if (window.location.hash === '#admin') {
      try { history.replaceState(null, '', window.location.pathname + window.location.search); } catch { /* navegador viejo */ }
    }
  };

  const submit = async (event) => {
    event.preventDefault();
    setBusy(true);
    setError('');
    try {
      await login(email.trim(), password);
      setPassword('');
      setLoginOpen(false);
      setAdminOpen(true);
    } catch (err) {
      setError(err.message || 'Email o contraseña incorrectos');
      setPassword('');
    } finally {
      setBusy(false);
    }
  };

  return (
    <div
      className={`admin-login-overlay${loginOpen ? ' open' : ''}`}
      onClick={(event) => { if (event.target === event.currentTarget) close(); }}
    >
      <form className="admin-login-box" onSubmit={submit} role="dialog" aria-modal="true" aria-label="Acceso administrador">
        <div className="admin-login-icon" aria-hidden="true">🔐</div>
        <div className="admin-login-title">Acceso admin</div>
        <div className="admin-login-sub">Ingresá con tu cuenta para editar la tienda.</div>

        <label className="adm-field" htmlFor="adminEmail">
          <span>Email</span>
          <input
            ref={emailRef}
            className="adm-input"
            id="adminEmail"
            type="email"
            autoComplete="username"
            placeholder="tu@email.com"
            value={email}
            onChange={(event) => setEmail(event.target.value)}
            required
          />
        </label>

        <label className="adm-field" htmlFor="adminPwd">
          <span>Contraseña</span>
          <span style={{ display: 'flex', gap: 6 }}>
            <input
              className="adm-input"
              id="adminPwd"
              type={visible ? 'text' : 'password'}
              autoComplete="current-password"
              placeholder="••••••••"
              value={password}
              onChange={(event) => setPassword(event.target.value)}
              required
            />
            <button
              type="button"
              className="adm-btn sec small"
              onClick={() => setVisible((value) => !value)}
              aria-label={visible ? 'Ocultar contraseña' : 'Mostrar contraseña'}
            >
              {visible ? '🙈' : '👁'}
            </button>
          </span>
        </label>

        <div className="admin-login-error" role="alert">{error}</div>

        <div className="admin-login-actions">
          <button type="button" className="adm-btn sec" onClick={close}>Cancelar</button>
          <button type="submit" className="adm-btn" disabled={busy}>{busy ? 'Ingresando…' : 'Ingresar'}</button>
        </div>
      </form>
    </div>
  );
}
