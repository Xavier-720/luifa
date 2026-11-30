package com.luifa.store.order;

/** Estado de un pedido en el panel admin. NUEVO = recién llegado, todavía sin atender. */
public enum OrderStatus {
    NUEVO,
    CONFIRMADO,
    CANCELADO
}
