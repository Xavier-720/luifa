import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { STORAGE } from '../config';
import { isAvailable } from '../utils';
import { useCatalog } from './CatalogContext';

/**
 * Pedido en curso (carrito). Cada renglón guarda solo código + talle + cantidad:
 * el nombre, la foto y el precio se leen siempre del catálogo actual.
 */
const CartContext = createContext(null);

function load() {
  try {
    const parsed = JSON.parse(localStorage.getItem(STORAGE.cart) || '[]');
    return Array.isArray(parsed)
      ? parsed.filter((i) => i && i.code && i.size && i.qty > 0)
      : [];
  } catch {
    return [];
  }
}

export function CartProvider({ children }) {
  const { products } = useCatalog();
  const [items, setItems] = useState(load);
  const [lastAdded, setLastAdded] = useState(null);

  useEffect(() => {
    try { localStorage.setItem(STORAGE.cart, JSON.stringify(items)); } catch { /* modo privado */ }
  }, [items]);

  /** Agrega una camiseta (código + talle). Si ya estaba, suma cantidad (máximo 10 por renglón). */
  const add = useCallback((code, size, qty = 1) => {
    const product = products.find((p) => p.code === code);
    if (!product || !isAvailable(product) || !product.sizes.includes(size)) return false;

    setItems((current) => {
      const index = current.findIndex((i) => i.code === code && i.size === size);
      if (index >= 0) {
        return current.map((item, i) => (
          i === index ? { ...item, qty: Math.min(10, item.qty + qty) } : item
        ));
      }
      return [...current, { code, size, qty: Math.min(10, qty) }];
    });
    setLastAdded({ code, size, qty });
    return true;
  }, [products]);

  /** Suma o resta cantidad. Si llega a cero, el renglón se elimina. */
  const changeQty = useCallback((index, delta) => {
    setItems((current) => current
      .map((item, i) => (i === index ? { ...item, qty: Math.min(10, item.qty + delta) } : item))
      .filter((item) => item.qty > 0));
  }, []);

  const remove = useCallback((index) => {
    setItems((current) => current.filter((_, i) => i !== index));
  }, []);

  const clear = useCallback(() => setItems([]), []);

  /** Deshace el último "agregar" (botón Deshacer del aviso). */
  const undoLast = useCallback(() => {
    if (!lastAdded) return;
    setItems((current) => current
      .map((item) => (
        item.code === lastAdded.code && item.size === lastAdded.size
          ? { ...item, qty: item.qty - lastAdded.qty }
          : item
      ))
      .filter((item) => item.qty > 0));
    setLastAdded(null);
  }, [lastAdded]);

  // Renglones con su producto y subtotal. "ok" indica si el talle sigue disponible.
  const lines = useMemo(() => items.map((item) => {
    const product = products.find((p) => p.code === item.code) || null;
    const ok = !!product && isAvailable(product) && product.sizes.includes(item.size);
    return {
      ...item,
      product,
      ok,
      subtotal: ok ? product.price * item.qty : 0,
    };
  }), [items, products]);

  const value = useMemo(() => ({
    items,
    lines,
    // Solo se cuentan las camisetas que siguen disponibles.
    units: lines.reduce((sum, line) => sum + (line.ok ? line.qty : 0), 0),
    total: lines.reduce((sum, line) => sum + line.subtotal, 0),
    add, changeQty, remove, clear, undoLast, lastAdded,
  }), [items, lines, add, changeQty, remove, clear, undoLast, lastAdded]);

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
}

export const useCart = () => useContext(CartContext);
