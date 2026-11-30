import { ALL_SIZES, PRODUCT_TYPES } from './config';

// ─────────────────────────────────────────────────────────────────────────────
// Formato y textos
// ─────────────────────────────────────────────────────────────────────────────

/** Formatea un número como pesos argentinos: 52000 → "$ 52.000". */
export const money = (n) => '$ ' + Math.round(Number(n) || 0).toLocaleString('es-AR');

/** "MILAN RONALDO 99 RETRO" → "Milan Ronaldo 99 Retro" (y corrige Fútbol/Básquet). */
export function titleCase(value) {
  return String(value || '')
    .toLowerCase()
    .replace(/(^|\s)\S/g, (m) => m.toUpperCase())
    .replace(/\bFutbol\b/g, 'Fútbol')
    .replace(/\bBasquet\b/g, 'Básquet');
}

/** Quita tildes y pasa a mayúsculas: sirve para buscar sin importar cómo se escriba. */
export const sinAcentos = (value) =>
  String(value || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toUpperCase();

/** 1 → "1 camiseta", 3 → "3 camisetas". */
export const plural = (n, word) => `${n} ${word}${Number(n) === 1 ? '' : 's'}`;

/** Fecha legible para el panel: 24/11/2026 18:30. */
export function formatDate(value) {
  if (!value) return '';
  try {
    return new Date(value).toLocaleString('es-AR', { dateStyle: 'short', timeStyle: 'short' });
  } catch {
    return '';
  }
}

// ─────────────────────────────────────────────────────────────────────────────
// WhatsApp, imágenes y links
// ─────────────────────────────────────────────────────────────────────────────

/** Arma https://wa.me/NUMERO?text=MENSAJE (el número va solo con dígitos). */
export function waLink(number, text) {
  const digits = String(number || '').replace(/\D/g, '');
  const base = `https://wa.me/${digits}`;
  return text ? `${base}?text=${encodeURIComponent(text)}` : base;
}

/**
 * Las fotos de Google Drive se pueden pedir en un tamaño concreto para que carguen rápido.
 * Para cualquier otra URL se devuelve igual.
 */
export function thumb(url, size) {
  const value = String(url || '');
  if (value.includes('drive.google.com/thumbnail')) {
    return value.replace(/([?&]sz=)w\d+/, `$1w${size}`);
  }
  return value;
}

/** Copia texto al portapapeles con una salida de emergencia para navegadores viejos. */
export async function copyText(text) {
  try {
    await navigator.clipboard.writeText(text);
    return true;
  } catch {
    try {
      const area = document.createElement('textarea');
      area.value = text;
      area.style.position = 'fixed';
      area.style.opacity = '0';
      document.body.appendChild(area);
      area.select();
      const ok = document.execCommand('copy');
      area.remove();
      return ok;
    } catch {
      return false;
    }
  }
}

// ─────────────────────────────────────────────────────────────────────────────
// Productos
// ─────────────────────────────────────────────────────────────────────────────

/** Normaliza lo que devuelve la API (por si algún campo viene nulo). */
export function normalizeProduct(p) {
  return {
    id: p.id,
    code: String(p.code || ''),
    name: p.name || '',
    type: p.type || 'FUTBOL',
    shirt: p.shirt || '',
    numberName: p.numberName || '',
    version: p.version || '',
    description: p.description || '',
    price: Number(p.price) || 0,
    listPrice: p.listPrice ? Number(p.listPrice) : null,
    discount: Number(p.discount) || 0,
    images: Array.isArray(p.images) ? p.images.filter(Boolean) : [],
    sizes: Array.isArray(p.sizes) ? p.sizes : [],
    lastUnits: Array.isArray(p.lastUnits) ? p.lastUnits : [],
    soldOut: !!p.soldOut,
    featured: !!p.featured,
    active: p.active !== false,
  };
}

/** Un producto disponible es el que no está agotado y tiene al menos un talle. */
export const isAvailable = (p) => !p.soldOut && p.sizes.length > 0;

/** Convierte un producto de la API al JSON que espera el backend al crear/editar. */
export function productToRequest(p, overrides = {}) {
  return {
    code: p.code || '',
    name: p.name || '',
    type: p.type || 'FUTBOL',
    shirt: p.shirt || '',
    numberName: p.numberName || '',
    version: p.version || '',
    description: p.description || '',
    price: Number(p.price) || 0,
    listPrice: p.listPrice ? Number(p.listPrice) : null,
    images: Array.isArray(p.images) ? p.images : [],
    sizes: Array.isArray(p.sizes) ? p.sizes : [],
    lastUnits: Array.isArray(p.lastUnits) ? p.lastUnits : [],
    soldOut: !!p.soldOut,
    featured: !!p.featured,
    active: p.active !== false,
    ...overrides,
  };
}

// ─────────────────────────────────────────────────────────────────────────────
// Importar / exportar catálogo (CSV y lista rápida)
// ─────────────────────────────────────────────────────────────────────────────

// Columnas del CSV (las mismas para importar y exportar).
export const CSV_HEADER =
  'codigo,nombre,tipo,prenda,dorsal,version,precio,precio_lista,talles,ultimas_unidades,agotado,destacado,descripcion,imagen,imagen2';

// Plantilla de ejemplo del botón "Descargar plantilla CSV".
export const CSV_TEMPLATE =
  CSV_HEADER +
  '\n010,MILAN RONALDO 99 RETRO,FUTBOL,MILAN,RONALDO 99,RETRO,52000,58000,"M;L;XL",XL,no,si,"Temporada 2006/07, dorsal dorado.",https://url-de-la-foto.com/frente.jpg,https://url-de-la-foto.com/dorso.jpg\n' +
  '001,LAKERS KOBE 24 PLAYER,BASQUET,LAKERS,KOBE 24,PLAYER,58000,66000,"M;L;XL",XL,no,si,"Versión jugador, tela liviana.",,,';

/** Descarga un archivo generado en el navegador. */
export function downloadFile(filename, content, type = 'text/plain;charset=utf-8') {
  const url = URL.createObjectURL(new Blob([content], { type }));
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  a.click();
  URL.revokeObjectURL(url);
}

/** Detecta si el CSV usa ";" o "," como separador. */
function detectDelimiter(firstLine) {
  const commas = (firstLine.match(/,/g) || []).length;
  const semis = (firstLine.match(/;/g) || []).length;
  return semis > commas ? ';' : ',';
}

/** Parser CSV que respeta comillas (un campo puede contener comas o saltos de línea). */
function parseCsvRows(text) {
  const clean = text.replace(/^\uFEFF/, '');
  const delimiter = detectDelimiter(clean.split(/\r?\n/)[0] || '');
  const rows = [];
  let row = [];
  let field = '';
  let inQuotes = false;
  for (let i = 0; i < clean.length; i++) {
    const c = clean[i];
    if (inQuotes) {
      if (c === '"' && clean[i + 1] === '"') { field += '"'; i++; }
      else if (c === '"') inQuotes = false;
      else field += c;
    } else if (c === '"') inQuotes = true;
    else if (c === delimiter) { row.push(field); field = ''; }
    else if (c === '\n' || c === '\r') {
      if (c === '\r' && clean[i + 1] === '\n') i++;
      row.push(field); field = '';
      if (row.some((v) => v.trim() !== '')) rows.push(row);
      row = [];
    } else field += c;
  }
  row.push(field);
  if (row.some((v) => v.trim() !== '')) rows.push(row);
  return rows;
}

const toInt = (v) => parseInt(String(v ?? '').replace(/\D/g, ''), 10) || 0;
const splitList = (v) => String(v || '').split(/[;,|]/).map((s) => s.trim()).filter(Boolean);
const toBool = (v) => /^(si|sí|s|true|1|x|yes)$/i.test(String(v || '').trim());

/** Convierte talles sueltos a los válidos ("2xl" → "XXL", "xxxl" → "3XL"). */
export function normalizeSize(value) {
  const t = String(value || '').toUpperCase().replace(/\s+/g, '');
  return { XXXL: '3XL', XXXXL: '4XL', '2XL': 'XXL' }[t] || t;
}

/** Arma un producto en el formato de la API a partir de una fila importada. */
function buildProduct(row) {
  // Acepta "Fútbol", "futbol", "MLB", "Street"... y cae en los dos tipos históricos si no coincide.
  const rawType = sinAcentos(row.tipo).trim();
  const type = PRODUCT_TYPES.find((option) => option.value === rawType)?.value
    || (/BASQ/.test(rawType) ? 'BASQUET' : 'FUTBOL');
  const sizes = splitList(row.talles).map(normalizeSize).filter((s) => ALL_SIZES.includes(s));
  const lastUnits = splitList(row.ultimasUnidades).map(normalizeSize).filter((s) => sizes.includes(s));
  return {
    code: String(row.codigo || '').trim(),
    name: String(row.nombre || '').trim() || 'Producto sin nombre',
    type,
    shirt: String(row.prenda || '').trim(),
    numberName: String(row.dorsal || '').trim(),
    version: String(row.version || '').trim(),
    description: String(row.descripcion || '').trim(),
    price: toInt(row.precio),
    listPrice: toInt(row.precioLista) > toInt(row.precio) ? toInt(row.precioLista) : null,
    sizes,
    lastUnits,
    soldOut: toBool(row.agotado) || sizes.length === 0,
    featured: toBool(row.destacado),
    active: true,
    images: [row.imagen, row.imagen2].map((u) => String(u || '').trim()).filter((u) => /^(https?:\/\/|\/)/.test(u)),
  };
}

/** CSV → productos listos para la API. */
export function csvToProducts(text) {
  const rows = parseCsvRows(text);
  if (rows.length < 2) return [];
  const header = rows[0].map((h) => h.trim().toLowerCase().replace(/['"]/g, ''));
  const col = (row, ...names) => {
    for (const n of names) {
      const idx = header.indexOf(n);
      if (idx >= 0) return (row[idx] || '').trim();
    }
    return '';
  };
  return rows.slice(1).map((row) => buildProduct({
    codigo: col(row, 'codigo', 'código', 'code'),
    nombre: col(row, 'nombre', 'name'),
    tipo: col(row, 'tipo', 'type'),
    prenda: col(row, 'prenda', 'shirt', 'equipo'),
    dorsal: col(row, 'dorsal', 'number_name', 'numero', 'nombre_dorsal'),
    version: col(row, 'version', 'versión'),
    descripcion: col(row, 'descripcion', 'descripción', 'description'),
    precio: col(row, 'precio', 'price'),
    precioLista: col(row, 'precio_lista', 'precio lista', 'precio_anterior', 'list_price'),
    talles: col(row, 'talles', 'sizes') || 'S;M;L',
    ultimasUnidades: col(row, 'ultimas_unidades', 'últimas unidades', 'last_units', 'ultimas'),
    agotado: col(row, 'agotado', 'sold_out', 'soldout'),
    destacado: col(row, 'destacado', 'featured'),
    imagen: col(row, 'imagen', 'img', 'foto', 'image'),
    imagen2: col(row, 'imagen2', 'img2', 'dorso', 'image2'),
  }));
}

/**
 * Formato rápido (una línea por producto, separada por "|"):
 * Nombre | Tipo | Precio | Precio lista | Talles | Prenda | Dorsal | Versión | Descripción
 */
export function bulkTextToProducts(text) {
  return text.split(/\r?\n/).map((line) => line.trim()).filter(Boolean).map((line) => {
    const [nombre, tipo, precio, precioLista, talles, prenda, dorsal, version, descripcion] =
      line.split('|').map((p) => p.trim());
    if (!nombre || !precio) return null;
    return buildProduct({
      nombre, tipo, precio, precioLista, talles: talles || 'S;M;L;XL',
      prenda, dorsal, version, descripcion, agotado: '', destacado: '', imagen: '', imagen2: '',
    });
  }).filter(Boolean);
}

// Escapa un valor para CSV: lo encierra entre comillas y duplica las comillas internas.
const q = (v) => `"${String(v ?? '').replace(/"/g, '""')}"`;

/** Convierte la lista de productos del catálogo a texto CSV. */
export function productsToCsv(products) {
  const rows = products.map((p) => [
    q(p.code), q(p.name), p.type, q(p.shirt), q(p.numberName), q(p.version),
    p.price, p.listPrice || '', q(p.sizes.join(';')), q(p.lastUnits.join(';')),
    p.soldOut ? 'si' : 'no', p.featured ? 'si' : 'no', q(p.description),
    q(p.images[0] || ''), q(p.images[1] || ''),
  ].join(','));
  return CSV_HEADER + '\n' + rows.join('\n');
}
