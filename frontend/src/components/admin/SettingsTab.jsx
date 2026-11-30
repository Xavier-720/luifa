import { useState } from 'react';
import { authApi } from '../../api/endpoints';
import { useAuth } from '../../context/AuthContext';
import { useUI } from '../../context/UIContext';

/** Pestaña "Ajustes": cuenta del administrador y cambio de contraseña. */
export default function SettingsTab() {
  const { user } = useAuth();
  const { showToast, setAdminOpen } = useUI();

  const [current, setCurrent] = useState('');
  const [next, setNext] = useState('');
  const [repeat, setRepeat] = useState('');
  const [busy, setBusy] = useState(false);

  const submit = async (event) => {
    event.preventDefault();
    if (next.length < 8) return showToast('La contraseña nueva debe tener al menos 8 caracteres');
    if (next !== repeat) return showToast('Las contraseñas nuevas no coinciden');

    setBusy(true);
    try {
      await authApi.changePassword(current, next);
      setCurrent('');
      setNext('');
      setRepeat('');
      showToast('Contraseña actualizada ✓');
    } catch (error) {
      showToast(error.message);
    } finally {
      setBusy(false);
    }
  };

  return (
    <>
      <h2 className="adm-section-title">Ajustes</h2>
      <p className="adm-hint">Cuenta con la que estás editando la tienda y seguridad del acceso.</p>

      <div className="adm-card soft" style={{ marginBottom: 18 }}>
        <div className="adm-card-head"><h3>Cuenta</h3><span className="adm-pill purple">Administrador</span></div>
        <div className="adm-grid">
          <div className="adm-field">
            <span>Nombre</span>
            <strong>{user?.name || '—'}</strong>
          </div>
          <div className="adm-field">
            <span>Email</span>
            <strong>{user?.email || '—'}</strong>
          </div>
        </div>
        <div className="adm-actions" style={{ marginTop: 0 }}>
          <button type="button" className="adm-btn sec" onClick={() => setAdminOpen(false)}>Ver la tienda</button>
        </div>
      </div>

      <div className="adm-card">
        <div className="adm-card-head"><h3>Cambiar contraseña</h3></div>
        <form onSubmit={submit} className="adm-grid three">
          <label className="adm-field">
            <span>Contraseña actual</span>
            <input className="adm-input" type="password" autoComplete="current-password"
                   value={current} onChange={(event) => setCurrent(event.target.value)} required />
          </label>
          <label className="adm-field">
            <span>Contraseña nueva</span>
            <input className="adm-input" type="password" autoComplete="new-password" minLength={8}
                   value={next} onChange={(event) => setNext(event.target.value)} required />
          </label>
          <label className="adm-field">
            <span>Repetir contraseña nueva</span>
            <input className="adm-input" type="password" autoComplete="new-password" minLength={8}
                   value={repeat} onChange={(event) => setRepeat(event.target.value)} required />
          </label>
          <div className="adm-field full">
            <button type="submit" className="adm-btn" disabled={busy} style={{ justifySelf: 'start' }}>
              {busy ? 'Guardando…' : 'Actualizar contraseña'}
            </button>
          </div>
        </form>
      </div>

      <h2 className="adm-section-title">Cómo entrar al panel</h2>
      <p className="adm-hint">
        Desde la tienda, tocá el botón discreto <strong>Admin</strong> al pie de la página, o agregá
        <code> #admin</code> al final de la dirección. La sesión queda guardada en este navegador hasta que
        cierres sesión.
      </p>
    </>
  );
}
