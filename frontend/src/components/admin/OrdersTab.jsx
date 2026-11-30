import { useState } from 'react';
import { adminApi } from '../../api/endpoints';
import { useUI } from '../../context/UIContext';
import { ORDER_STATUSES, orderStatus } from '../../content/orderStatus';
import { formatDate, money } from '../../utils';

/** Pestaña "Pedidos": todos los pedidos registrados y el cambio de estado. */
export default function OrdersTab({ orders, onChanged }) {
  const { showToast } = useUI();
  const [filter, setFilter] = useState('');
  const [busyId, setBusyId] = useState(null);

  const list = filter ? orders.filter((order) => order.status === filter) : orders;

  const changeStatus = async (order, status) => {
    setBusyId(order.id);
    try {
      await adminApi.setOrderStatus(order.id, status);
      showToast(`Pedido ${order.code}: ${orderStatus(status).label.toLowerCase()}`);
      onChanged?.();
    } catch (error) {
      showToast(error.message);
    } finally {
      setBusyId(null);
    }
  };

  return (
    <>
      <h2 className="adm-section-title">Pedidos</h2>
      <p className="adm-hint">Los pedidos se registran al enviarse por WhatsApp. Marcá su estado a medida que los atendés.</p>

      <div className="adm-search">
        <select className="adm-select" value={filter} onChange={(event) => setFilter(event.target.value)}>
          <option value="">Todos los estados</option>
          {ORDER_STATUSES.map((status) => <option key={status.value} value={status.value}>{status.label}</option>)}
        </select>
        <span className="adm-count">{list.length} de {orders.length} pedidos</span>
      </div>

      {list.length === 0 ? <div className="adm-empty">No hay pedidos para mostrar.</div> : null}

      <div style={{ display: 'grid', gap: 10 }}>
        {list.map((order) => {
          const status = orderStatus(order.status);
          return (
            <div className="adm-order" key={order.id}>
              <div className="adm-order-head">
                <div>
                  <div className="adm-order-code">{order.code}</div>
                  <div className="adm-order-meta">
                    {formatDate(order.createdAt)} · {order.customerName || 'Sin nombre'}
                    {order.city ? ` · ${order.city}` : ''}
                  </div>
                </div>
                <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                  <span className={`adm-pill ${status.className}`}>{status.label}</span>
                  <select
                    className="adm-select"
                    style={{ width: 150 }}
                    value={order.status}
                    disabled={busyId === order.id}
                    onChange={(event) => changeStatus(order, event.target.value)}
                    aria-label={`Estado del pedido ${order.code}`}
                  >
                    {ORDER_STATUSES.map((option) => <option key={option.value} value={option.value}>{option.label}</option>)}
                  </select>
                </div>
              </div>

              <div className="adm-order-items">
                {order.items.map((item, index) => (
                  <div key={index} style={{ display: 'flex', justifyContent: 'space-between', gap: 12 }}>
                    <span>
                      {item.quantity} × {item.name}
                      {item.size ? ` · Talle ${item.size}` : ''}
                      {item.note ? <small style={{ color: 'var(--ink-3)' }}> — {item.note}</small> : null}
                    </span>
                    <b style={{ whiteSpace: 'nowrap' }}>{money(item.unitPrice * item.quantity)}</b>
                  </div>
                ))}
              </div>

              <div style={{ display: 'flex', justifyContent: 'space-between', gap: 12, flexWrap: 'wrap' }}>
                <div className="adm-order-meta">
                  {order.delivery ? `Entrega: ${order.delivery}` : 'Sin entrega indicada'}
                  {order.notes ? ` · ${order.notes}` : ''}
                </div>
                <div className="adm-order-total">{money(order.total)}</div>
              </div>
            </div>
          );
        })}
      </div>
    </>
  );
}
