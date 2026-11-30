import { sinAcentos, isAvailable } from '../utils';

/** Selecciones nacionales reconocidas (para el acceso rápido "Selecciones"). */
const SELECCIONES = [
  'ARGENTINA', 'BRASIL', 'URUGUAY', 'PARAGUAY', 'CHILE', 'COLOMBIA', 'PERU', 'ECUADOR',
  'VENEZUELA', 'BOLIVIA', 'MEXICO', 'ESTADOS UNIDOS', 'ALEMANIA', 'FRANCIA', 'ESPANA',
  'ITALIA', 'INGLATERRA', 'PORTUGAL', 'HOLANDA', 'PAISES BAJOS', 'BELGICA', 'CROACIA',
  'DINAMARCA', 'SUECIA', 'SUIZA', 'JAPON', 'COREA', 'MARRUECOS', 'NIGERIA', 'CAMERUN',
  'SENEGAL', 'GHANA', 'ESCOCIA', 'GALES', 'IRLANDA', 'SERBIA', 'POLONIA', 'RUSIA',
  'JAMAICA', 'CANADA', 'USA', 'COSTA RICA', 'AUSTRALIA', 'GRECIA', 'TURQUIA', 'AUSTRIA',
  'NORUEGA', 'UCRANIA', 'CHEQUIA', 'REPUBLICA CHECA', 'ARABIA SAUDITA', 'IRAN', 'EGIPTO',
  'ARGELIA', 'TUNEZ', 'COSTA DE MARFIL', 'HONDURAS', 'PANAMA',
];

/** ¿La prenda es una selección nacional? (se busca el país al principio del texto). */
export function esSeleccion(product) {
  if (product.type && product.type !== 'FUTBOL') return false;
  const text = sinAcentos(product.shirt)
    .replace(/[^A-Z ]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim()
    .replace(/^(CAMPERA|CONJUNTO|SHORT|ROMPEVIENTO|BUZO|MUSCULOSA|REMERA|CHOMBA) /, '');
  return SELECCIONES.some((country) => text === country || text.indexOf(`${country} `) === 0);
}

/** Todo el texto buscable de un producto, con espacios alrededor. */
export const productText = (product) =>
  ` ${sinAcentos([product.name, product.shirt, product.version, product.description].join(' '))} `;

/** ¿El producto coincide con un acceso rápido (Boca, Retro, Selecciones...)? */
export function matchesSuggestion(product, suggestion) {
  if (!suggestion) return true;
  const text = productText(product);

  if (suggestion.type && product.type !== suggestion.type) return false;
  if (suggestion.selections && !(esSeleccion(product) || text.includes('SELECCION'))) return false;
  if (suggestion.words && !suggestion.words.some((word) => text.includes(` ${sinAcentos(word)}`))) return false;
  if (suggestion.exclude && suggestion.exclude.some((word) => text.includes(sinAcentos(word)))) return false;
  return true;
}

/** Cuenta cuántos productos disponibles coinciden con cada acceso rápido (para mostrar el numerito). */
export function suggestionCounts(products, suggestions) {
  const available = products.filter(isAvailable);
  return (suggestions || [])
    .map((suggestion) => ({
      suggestion,
      count: available.filter((p) => matchesSuggestion(p, suggestion)).length,
    }))
    .filter((entry) => entry.count > 0);
}

/**
 * Aplica búsqueda, tipo, talle, ofertas, favoritos, acceso rápido y orden.
 * Recibe la sugerencia ya resuelta para no depender del contenido.
 */
export function applyFilters(products, { query, filters, favorites, suggestion }) {
  const text = sinAcentos(String(query || '').trim());

  const list = products.filter((product) => {
    if (suggestion && !matchesSuggestion(product, suggestion)) return false;
    if (filters.type && product.type !== filters.type) return false;
    if (filters.size && !product.sizes.includes(filters.size)) return false;
    if (filters.offers && !(product.discount > 0 && isAvailable(product))) return false;
    if (filters.favoritesOnly && !favorites.includes(product.code)) return false;
    if (text) {
      const haystack = sinAcentos(`${product.name} ${product.type} ${product.description} ${product.code} ${product.shirt} ${product.numberName} ${product.version}`);
      if (text.split(/\s+/).some((word) => !haystack.includes(word))) return false;
    }
    return true;
  });

  if (filters.sort === 'destacados') {
    // Fútbol primero, manteniendo el orden que ya trae la API (destacados arriba).
    list.sort((a, b) => (a.type === 'FUTBOL' ? 0 : 1) - (b.type === 'FUTBOL' ? 0 : 1));
  } else if (filters.sort === 'menor') {
    list.sort((a, b) => a.price - b.price);
  } else if (filters.sort === 'mayor') {
    list.sort((a, b) => b.price - a.price);
  } else if (filters.sort === 'ofertas') {
    list.sort((a, b) => b.discount - a.discount);
  }

  // Las agotadas siempre al final.
  list.sort((a, b) => (a.soldOut ? 1 : 0) - (b.soldOut ? 1 : 0));
  return list;
}
