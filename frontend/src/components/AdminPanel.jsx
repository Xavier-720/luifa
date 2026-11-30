import { useCallback, useEffect, useState } from 'react';
import AddTab from './admin/AddTab';
import ContentTab from './admin/ContentTab';
import DashboardTab from './admin/DashboardTab';
import ImportTab from './admin/ImportTab';
import MysteryTab from './admin/MysteryTab';
import OrdersTab from './admin/OrdersTab';
import ProductsTab from './admin/ProductsTab';
import SettingsTab from './admin/SettingsTab';
import { adminApi } from '../api/endpoints';
import { useAuth } from '../context/AuthContext';
import { useCatalog } from '../context/CatalogContext';
import { useUI } from '../context/UIContext';

// Pestañas del panel: [id, texto].
const TABS = [
  ['dashboard', '📊 Dashboard'],
  ['productos', '👕 Productos'],
  ['agregar', '➕ Agregar'],
  ['mystery', '📦 Mystery Box'],
  ['contenido', '✏️ Contenido'],
  ['pedidos', '🧾 Pedidos'],
  ['importar', '📂 Importar'],
  ['ajustes', '⚙ Ajustes'],
];

/** Panel de administración: edita productos, Mystery Boxes, contenido, pedidos y ajustes. */
export default function AdminPanel() {
  const { isAdmin, logout } = useAuth();
  const { adminOpen, setAdminOpen, showToast } = useUI();
  const { reload } = useCatalog();

  const [tab, setTab] = useState('dashboard');
  const [orders, setOrders] = useState([]);

  const loadOrders = useCallback(() => {
    adminApi.orders().then(setOrders).catch((error) => showToast(error.message));
  }, [showToast]);

  useEffect(() => {
    if (adminOpen && isAdmin) loadOrders();
  }, [adminOpen, isAdmin, loadOrders]);

  const close = () => {
    setAdminOpen(false);
    if (window.location.hash === '#admin') {
      try { history.replaceState(null, '', window.location.pathname + window.location.search); } catch { /* navegador viejo */ }
    }
  };

  const signOut = () => {
    logout();
    close();
    showToast('Sesión cerrada');
  };

  /** Después de guardar un producto o una caja se refresca la tienda pública. */
  const onChanged = () => {
    reload();
    loadOrders();
  };

  return (
    <div
      className={`admin-overlay${adminOpen && isAdmin ? ' open' : ''}`}
      onClick={(event) => { if (event.target === event.currentTarget) close(); }}
    >
      <div className="admin-panel" role="dialog" aria-modal="true" aria-label="Panel de administración">
        <div className="admin-head">
          <div>
            <div className="admin-head-title">⚙ Panel de administración</div>
            <div className="admin-head-sub">LAS CAMISETAS DE LUIFA</div>
          </div>
          <button className="admin-x" type="button" onClick={close} aria-label="Cerrar">✕</button>
        </div>

        <div className="admin-body">
          <nav className="admin-sidebar" aria-label="Secciones del panel">
            {TABS.map(([id, label]) => (
              <button
                key={id}
                type="button"
                className={`admin-tab-btn${tab === id ? ' active' : ''}`}
                onClick={() => setTab(id)}
              >
                {label}
              </button>
            ))}
            <button type="button" className="admin-tab-btn danger" onClick={signOut}>🚪 Cerrar sesión</button>
          </nav>

          <div className="admin-content">
            {adminOpen && isAdmin ? (
              <>
                {tab === 'dashboard' && <DashboardTab orders={orders} goTo={setTab} />}
                {tab === 'productos' && <ProductsTab onChanged={onChanged} />}
                {tab === 'agregar' && <AddTab onChanged={onChanged} goTo={setTab} />}
                {tab === 'mystery' && <MysteryTab onChanged={onChanged} />}
                {tab === 'contenido' && <ContentTab onSaved={reload} />}
                {tab === 'pedidos' && <OrdersTab orders={orders} onChanged={loadOrders} />}
                {tab === 'importar' && <ImportTab onChanged={onChanged} />}
                {tab === 'ajustes' && <SettingsTab />}
              </>
            ) : null}
          </div>
        </div>
      </div>
    </div>
  );
}
