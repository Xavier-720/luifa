import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react';
import { STORAGE } from '../config';

/**
 * Estado de la interfaz: tema, buscador, ventanas abiertas y aviso (toast).
 * Cualquier componente puede leerlo con useUI() sin recibirlo por props.
 */
const UIContext = createContext(null);

function initialTheme() {
  try {
    const saved = localStorage.getItem(STORAGE.theme);
    if (saved === 'light' || saved === 'dark') return saved;
  } catch { /* modo privado */ }
  return window.matchMedia?.('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
}

export function UIProvider({ children }) {
  const [theme, setTheme] = useState(initialTheme);

  // Ventana abierta: { type: 'product', code } | { type: 'mystery', packId } | { type: 'cart' } | null.
  const [dialog, setDialog] = useState(null);
  const [loginOpen, setLoginOpen] = useState(false);
  const [adminOpen, setAdminOpen] = useState(false);

  // Buscador del encabezado (lo lee el catálogo para filtrar).
  const [query, setQuery] = useState('');

  // Aviso inferior. "action" permite ofrecer un botón (por ejemplo, Deshacer).
  const [toast, setToast] = useState(null);
  const toastTimer = useRef(null);

  // El atributo data-theme del <html> es el que activa el tema oscuro en el CSS.
  useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme);
    try { localStorage.setItem(STORAGE.theme, theme); } catch { /* modo privado */ }
  }, [theme]);

  const toggleTheme = useCallback(() => {
    setTheme((current) => (current === 'dark' ? 'light' : 'dark'));
  }, []);

  const showToast = useCallback((text, action = null) => {
    setToast({ text, action });
    clearTimeout(toastTimer.current);
    toastTimer.current = setTimeout(() => setToast(null), 4500);
  }, []);

  const hideToast = useCallback(() => {
    clearTimeout(toastTimer.current);
    setToast(null);
  }, []);

  const closeDialog = useCallback(() => setDialog(null), []);
  const openProduct = useCallback((code) => setDialog({ type: 'product', code }), []);
  const openMystery = useCallback((packId = null) => setDialog({ type: 'mystery', packId }), []);
  const openCart = useCallback(() => setDialog({ type: 'cart' }), []);

  // ESC cierra la ventana de arriba.
  useEffect(() => {
    const onKey = (event) => {
      if (event.key !== 'Escape') return;
      if (dialog) setDialog(null);
      else if (loginOpen) setLoginOpen(false);
    };
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, [dialog, loginOpen]);

  // Bloquea el scroll del fondo mientras hay una ventana abierta (sobre todo en celular).
  useEffect(() => {
    const open = !!dialog || loginOpen || adminOpen;
    document.body.style.overflow = open ? 'hidden' : '';
    return () => { document.body.style.overflow = ''; };
  }, [dialog, loginOpen, adminOpen]);

  const value = useMemo(() => ({
    theme, toggleTheme,
    query, setQuery,
    dialog, openProduct, openMystery, openCart, closeDialog,
    toast, showToast, hideToast,
    loginOpen, setLoginOpen,
    adminOpen, setAdminOpen,
  }), [theme, toggleTheme, query, dialog, openProduct, openMystery, openCart, closeDialog,
    toast, showToast, hideToast, loginOpen, adminOpen]);

  return <UIContext.Provider value={value}>{children}</UIContext.Provider>;
}

// Atajo:  const { showToast, openProduct } = useUI();
export const useUI = () => useContext(UIContext);
