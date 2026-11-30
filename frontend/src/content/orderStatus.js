/** Estados posibles de un pedido y cómo se muestran en el panel. */
export const ORDER_STATUSES = [
  { value: 'NUEVO', label: 'Nuevo', className: 'gold' },
  { value: 'CONFIRMADO', label: 'Confirmado', className: 'ok' },
  { value: 'CANCELADO', label: 'Cancelado', className: 'off' },
];

export const orderStatus = (value) =>
  ORDER_STATUSES.find((status) => status.value === value) || ORDER_STATUSES[0];
