import { useEffect, useState } from 'react';
import { adminApi } from '../../api/endpoints';
import { formatDate, money } from '../../utils';
import { orderStatus } from '../../content/orderStatus';

/** Pestaña Dashboard: números del negocio, últimos pedidos y accesos rápidos. */
export default function DashboardTab({ orders, goTo }) {
  const [stats, setStats] = useState(null);

  useEffect(() => {
    adminApi.stats().then(setStats).catch(() => setStats(null));
  }, [orders.length]);

  const value = (number) => (stats ? number : '…');

  return (
    <>
      <h2 className="adm-section-title">Dashboard</h2>
      <p className="adm-hint">Resumen de la tienda y últimos pedidos recibidos.</p>

      <div className="adm-stats">
        <div className="adm-stat">
          <div className="adm-stat-lbl">Productos</div>
          <div className="adm-stat-val">{value(stats?.products)}</div>
          <div className="adm-stat-sub">Visibles en el catálogo</div>
        </div>
        <div className="adm-stat">
          <div className="adm-stat-lbl">Mystery Box</div>
          <div className="adm-stat-val">{value(stats?.mysteryBoxes)}</div>
          <div className="adm-stat-sub">Packs disponibles</div>
        </div>
        <div className="adm-stat">
          <div className="adm-stat-lbl">Nuevos este mes</div>
          <div className="adm-stat-val">{value(stats?.newProducts)}</div>
          <div className="adm-stat-sub">Productos agregados</div>
        </div>
        <div className="adm-stat">
          <div className="adm-stat-lbl">Pedidos</div>
          <div className="adm-stat-val">{value(stats?.orders)}</div>
          <div className="adm-stat-sub">{stats ? `${stats.newOrders} sin atender` : 'Registrados'}</div>
        </div>
        <div className="adm-stat">
          <div className="adm-stat-lbl">Ventas del mes</div>
          <div className="adm-stat-val" style={{ fontSize: 26 }}>{stats ? money(stats.monthSales) : '…'}</div>
          <div className="adm-stat-sub">Sin pedidos cancelados</div>
        </div>
      </div>

      <h2 className="adm-section-title">Últimos pedidos</h2>
      <div className="adm-table-wrap">
        <table className="adm-table">
          <thead>
            <tr><th>Pedido</th><th>Cliente</th><th>Fecha</th><th>Total</th><th>Estado</th></tr>
          </thead>
          <tbody>
            {orders.length === 0 ? (
              <tr><td colSpan={5} className="adm-empty">Todavía no hay pedidos.</td></tr>
            ) : orders.slice(0, 10).map((order) => {
              const status = orderStatus(order.status);
              return (
                <tr key={order.id}>
                  <td><b>{order.code}</b></td>
                  <td>{order.customerName || 'Sin nombre'}</td>
                  <td>{formatDate(order.createdAt)}</td>
                  <td>{money(order.total)}</td>
                  <td><span className={`adm-pill ${status.className}`}>{status.label}</span></td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      <h2 className="adm-section-title">Acciones rápidas</h2>
      <div className="adm-actions">
        <button type="button" className="adm-btn" onClick={() => goTo('agregar')}>➕ Agregar producto</button>
        <button type="button" className="adm-btn sec" onClick={() => goTo('contenido')}>✏️ Editar contenido</button>
        <button type="button" className="adm-btn sec" onClick={() => goTo('importar')}>📂 Importar catálogo</button>
        <button type="button" className="adm-btn sec" onClick={() => goTo('pedidos')}>🧾 Ver pedidos</button>
      </div>
    </>
  );
}
