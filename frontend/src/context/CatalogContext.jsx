import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { shopApi } from '../api/endpoints';
import { DEFAULT_CONTENT, mergeContent } from '../content/defaults';
import { normalizeProduct } from '../utils';
import { STORAGE } from '../config';

/**
 * Datos de la tienda: productos, Mystery Boxes y contenido editable.
 * También guarda favoritos y "vistos recientemente" en el navegador.
 */
const CatalogContext = createContext(null);

function readLocal(key, fallback) {
  try {
    const value = JSON.parse(localStorage.getItem(key) || 'null');
    return Array.isArray(value) ? value : fallback;
  } catch {
    return fallback;
  }
}

function writeLocal(key, value) {
  try { localStorage.setItem(key, JSON.stringify(value)); } catch { /* modo privado */ }
}

export function CatalogProvider({ children }) {
  const [products, setProducts] = useState([]);
  const [mysteryBoxes, setMysteryBoxes] = useState([]);
  const [content, setContent] = useState(DEFAULT_CONTENT);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);

  const [favorites, setFavorites] = useState(() => readLocal(STORAGE.favorites, []));
  const [viewed, setViewed] = useState(() => readLocal(STORAGE.viewed, []));

  // Filtros del catálogo. Viven acá para que la portada, el pie y las tarjetas de categoría
  // puedan cambiarlos sin pasar props por medio de toda la página.
  const EMPTY_FILTERS = { type: '', size: '', offers: false, suggestion: '', sort: 'destacados', favoritesOnly: false };
  const [filters, setFilters] = useState(EMPTY_FILTERS);
  const patchFilters = useCallback((patch) => setFilters((current) => ({ ...current, ...patch })), []);
  const clearFilters = useCallback(() => setFilters(EMPTY_FILTERS), []);

  /** Trae todo lo público. Si falla una parte, el resto se sigue mostrando. */
  const reload = useCallback(async () => {
    setLoading(true);
    const [productsResult, boxesResult, contentResult] = await Promise.allSettled([
      shopApi.products(),
      shopApi.mysteryBoxes(),
      shopApi.content(),
    ]);

    if (productsResult.status === 'fulfilled' && Array.isArray(productsResult.value)) {
      setProducts(productsResult.value.map(normalizeProduct));
      setError(false);
    } else {
      setError(true);
    }

    setMysteryBoxes(boxesResult.status === 'fulfilled' && Array.isArray(boxesResult.value)
      ? boxesResult.value
      : []);

    setContent(mergeContent(DEFAULT_CONTENT, contentResult.status === 'fulfilled' ? contentResult.value : {}));
    setLoading(false);
  }, []);

  useEffect(() => { reload(); }, [reload]);

  // ── Favoritos ──────────────────────────────────────────────────────────────
  const toggleFavorite = useCallback((code) => {
    setFavorites((current) => {
      const next = current.includes(code) ? current.filter((c) => c !== code) : [...current, code];
      writeLocal(STORAGE.favorites, next);
      return next;
    });
  }, []);

  const isFavorite = useCallback((code) => favorites.includes(code), [favorites]);

  // ── Vistos recientemente ──────────────────────────────────────────────────
  const recordViewed = useCallback((code) => {
    setViewed((current) => {
      const next = [code, ...current.filter((c) => c !== code)].slice(0, 10);
      writeLocal(STORAGE.viewed, next);
      return next;
    });
  }, []);

  const clearViewed = useCallback(() => {
    setViewed([]);
    writeLocal(STORAGE.viewed, []);
  }, []);

  const productByCode = useCallback(
    (code) => products.find((p) => p.code === code) || null,
    [products],
  );

  const value = useMemo(() => ({
    products, mysteryBoxes, content, loading, error,
    reload,
    favorites, toggleFavorite, isFavorite,
    viewed, recordViewed, clearViewed,
    productByCode,
    filters, patchFilters, clearFilters,
  }), [products, mysteryBoxes, content, loading, error, reload,
    favorites, toggleFavorite, isFavorite, viewed, recordViewed, clearViewed, productByCode,
    filters, patchFilters, clearFilters]);

  return <CatalogContext.Provider value={value}>{children}</CatalogContext.Provider>;
}

export const useCatalog = () => useContext(CatalogContext);
