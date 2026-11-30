import { useId, useState } from 'react';
import { thumb } from '../utils';

/**
 * Dibujo de camiseta (SVG) que se usa cuando un producto todavía no tiene fotos.
 * Reproduce el dorso con nombre y número y toma los colores del equipo.
 * Es el mismo dibujo de la tienda original, para que las camisetas sin foto no se vean rotas.
 */

const COLORES = {
  LAKERS: ['#552583', '#FDB927', '#FDB927'],
  BULLS: ['#CE1141', '#FFFFFF', '#111111'],
  CELTICS: ['#007A33', '#FFFFFF', '#BA9653'],
  WARRIORS: ['#1D428A', '#FFC72C', '#FFFFFF'],
  SPURS: ['#C4CED4', '#111111', '#111111'],
  ARGENTINA: ['#75AADB', '#FFFFFF', '#1B1429'],
  MILAN: ['#C8102E', '#D9B26A', '#111111'],
  INTER: ['#0B3F8C', '#FFFFFF', '#111111'],
  BRASIL: ['#FEDD00', '#009C3B', '#009C3B'],
  URUGUAY: ['#5CBFEB', '#FFFFFF', '#111111'],
  FRANCIA: ['#1B2A5C', '#FFFFFF', '#E10E2E'],
  ALEMANIA: ['#F2F2F2', '#111111', '#111111'],
  ESPANA: ['#C60B1E', '#FFC400', '#FFC400'],
  ITALIA: ['#0B5FB0', '#FFFFFF', '#FFFFFF'],
  JUVENTUS: ['#F2F2F2', '#111111', '#111111'],
  'REAL MADRID': ['#F2F2F2', '#2B2A6B', '#D4AF37'],
  BARCELONA: ['#A50044', '#EDBB00', '#004D98'],
  BOCA: ['#103F79', '#F3B229', '#F3B229'],
  RIVER: ['#F2F2F2', '#E2231A', '#E2231A'],
  'SAN LORENZO': ['#1B2A5C', '#E10E2E', '#E10E2E'],
  RACING: ['#75AADB', '#FFFFFF', '#1B1429'],
  INDEPENDIENTE: ['#E10E2E', '#FFFFFF', '#111111'],
  LIVERPOOL: ['#C8102E', '#F6EB61', '#FFFFFF'],
  'MANCHESTER UNITED': ['#DA291C', '#FFFFFF', '#111111'],
  'MANCHESTER CITY': ['#6CABDD', '#FFFFFF', '#1C2C5B'],
  CHELSEA: ['#034694', '#FFFFFF', '#FFFFFF'],
  ARSENAL: ['#EF0107', '#FFFFFF', '#FFFFFF'],
  BAYERN: ['#DC052D', '#FFFFFF', '#0066B2'],
  PSG: ['#004170', '#FFFFFF', '#DA291C'],
  'ATLETICO MADRID': ['#CB3524', '#FFFFFF', '#272E61'],
  NAPOLI: ['#12A0D7', '#FFFFFF', '#003C82'],
  ROMA: ['#8E1F2F', '#F0BC42', '#F0BC42'],
  LAZIO: ['#87D8F7', '#FFFFFF', '#15366F'],
  FIORENTINA: ['#482E92', '#FFFFFF', '#FFFFFF'],
  PARMA: ['#FFD200', '#1B4F9C', '#1B4F9C'],
  NEWCASTLE: ['#F2F2F2', '#141414', '#141414'],
  TOTTENHAM: ['#F2F2F2', '#132257', '#132257'],
  'WEST HAM': ['#7A263A', '#F3D459', '#1BB1E7'],
  AJAX: ['#F2F2F2', '#D2122E', '#D2122E'],
  BORUSSIA: ['#FDE100', '#111111', '#111111'],
  VALENCIA: ['#F2F2F2', '#111111', '#EE3524'],
  MARSELLA: ['#F2F2F2', '#2FAEE0', '#2FAEE0'],
  'INTER MIAMI': ['#F7B5CD', '#231F20', '#231F20'],
  GALAXY: ['#00245D', '#FFD200', '#FFFFFF'],
  FLAMENGO: ['#C52613', '#111111', '#111111'],
  CORINTHIANS: ['#F2F2F2', '#111111', '#111111'],
  SANTOS: ['#F2F2F2', '#111111', '#111111'],
  GREMIO: ['#0D80BF', '#111111', '#FFFFFF'],
  PORTUGAL: ['#C8102E', '#046A38', '#F1C40F'],
  HOLANDA: ['#F36C21', '#FFFFFF', '#111111'],
  INGLATERRA: ['#F2F2F2', '#1B2A5C', '#C8102E'],
  MEXICO: ['#006847', '#FFFFFF', '#CE1126'],
  COLOMBIA: ['#FCD116', '#003893', '#CE1126'],
  JAPON: ['#1B2A5C', '#FFFFFF', '#E10E2E'],
  CROACIA: ['#F2F2F2', '#D2122E', '#171796'],
  JAMAICA: ['#FED100', '#009B3A', '#111111'],
  CANADA: ['#D80621', '#FFFFFF', '#FFFFFF'],
  SERBIA: ['#C6363C', '#FFFFFF', '#0C4076'],
  VELEZ: ['#F2F2F2', '#1B4F9C', '#1B4F9C'],
  NEWELLS: ['#C8102E', '#111111', '#FFFFFF'],
  BANFIELD: ['#00843D', '#FFFFFF', '#FFFFFF'],
  BELGRANO: ['#6BB3E6', '#FFFFFF', '#111111'],
  PISTONS: ['#C8102E', '#1D42BA', '#FFFFFF'],
  SIXERS: ['#006BB6', '#ED174C', '#FFFFFF'],
  MAGIC: ['#0077C0', '#FFFFFF', '#111111'],
  KNICKS: ['#006BB6', '#F58426', '#FFFFFF'],
  HEAT: ['#98002E', '#F9A01B', '#111111'],
  NUGGETS: ['#0E2240', '#FEC524', '#8B2131'],
  SUNS: ['#1D1160', '#E56020', '#E56020'],
  RAPTORS: ['#753BBD', '#BA0C2F', '#FFFFFF'],
  CAVS: ['#860038', '#FDBB30', '#FDBB30'],
  NETS: ['#111111', '#FFFFFF', '#FFFFFF'],
  PACERS: ['#002D62', '#FDBB30', '#FDBB30'],
};

const ALIAS = {
  'BOCA JUNIORS': 'BOCA', 'AC MILAN': 'MILAN', 'INTER DE MILAN': 'INTER',
  'INTER BRASIL': 'INTER BRASIL', UNITED: 'MANCHESTER UNITED', CITY: 'MANCHESTER CITY',
  'BAYERN MUNICH': 'BAYERN', 'BAYER MUNICH': 'BAYERN', 'WHEST HAM': 'WEST HAM',
  'LOS ANGELES GALAXY': 'GALAXY', NEWELS: 'NEWELLS', CHICAGO: 'BULLS',
  'GOLDEN STATE': 'WARRIORS', 'NEW YORK': 'KNICKS', NYC: 'KNICKS', MIAMI: 'HEAT',
  DENVER: 'NUGGETS', BROOKLYN: 'NETS', INDIANA: 'PACERS', CELTIC: 'CELTIC',
};

const PALETA = [
  ['#552583', '#FDB927', '#FDB927'],
  ['#C8102E', '#FFFFFF', '#111111'],
  ['#007A33', '#FFFFFF', '#BA9653'],
  ['#1D428A', '#FFC72C', '#FFFFFF'],
  ['#111111', '#FDB927', '#FFFFFF'],
  ['#004B93', '#FFD100', '#FFD100'],
];

const DISENOS = {
  'ATLETICO MADRID': { t: 'rayas', c: ['#CB3524', '#F2F2F2'] },
  NEWCASTLE: { t: 'rayas', c: ['#141414', '#F2F2F2'] },
  BANFIELD: { t: 'rayas', c: ['#00843D', '#F2F2F2'] },
  CORINTHIANS: { t: 'pecho' },
  AJAX: { t: 'franja-v' },
  FLAMENGO: { t: 'aros', c: ['#C52613', '#141414'] },
  VELEZ: { t: 'v' },
  RIVER: { t: 'banda' },
  BOCA: { t: 'franja' },
  ARGENTINA: { t: 'rayas', c: ['#75AADB', '#FFFFFF'] },
  RACING: { t: 'rayas', c: ['#75AADB', '#FFFFFF'] },
  MILAN: { t: 'rayas', c: ['#C8102E', '#141414'] },
  INTER: { t: 'rayas', c: ['#0B3F8C', '#141414'] },
  JUVENTUS: { t: 'rayas', c: ['#141414', '#F2F2F2'] },
  BARCELONA: { t: 'rayas', c: ['#A50044', '#004D98'] },
  'SAN LORENZO': { t: 'rayas', c: ['#1B2A5C', '#C8102E'] },
  ALEMANIA: { t: 'pecho' },
  FRANCIA: { t: 'pecho' },
  ITALIA: { t: 'pecho' },
};

const sinAcentos = (value) =>
  String(value || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toUpperCase();

/** Encuentra el equipo dentro de "BOCA 2002 TITULAR" o "AC MILAN 07". */
function claveEquipo(product) {
  const text = sinAcentos(product.shirt).replace(/[^A-Z ]/g, ' ').replace(/\s+/g, ' ').trim();
  if (!text) return '';
  let best = '';
  let value = '';
  [ALIAS, COLORES].forEach((map) => {
    Object.keys(map).forEach((key) => {
      const normalized = sinAcentos(key);
      if ((text === normalized || text.indexOf(`${normalized} `) === 0) && normalized.length > best.length) {
        best = normalized;
        value = map === ALIAS ? map[key] : key;
      }
    });
  });
  return value || text;
}

const esVariante = (product) =>
  /SUPLENTE|\bSUP\b|NEGRA|ROJA|TRICOLOR|AZUL|BLANCA|BEIGE|DORADA|VERDE|ARQUERO|ROSADA|AMARILLA|ALTERNATIVA|ICON|ANIVERSARIO/
    .test(sinAcentos(product.shirt));

function hash(value) {
  let h = 0;
  for (let i = 0; i < value.length; i++) h = (h * 31 + value.charCodeAt(i)) | 0;
  return Math.abs(h);
}

export function coloresDe(product) {
  const key = claveEquipo(product);
  return COLORES[key] || PALETA[hash(key || product.name || '') % PALETA.length];
}

function datosDorso(product) {
  const dorsal = String(product.numberName || '').trim();
  const numero = (dorsal.match(/\d+/) || [''])[0];
  let nombre = dorsal.replace(/\d+/g, '').trim() || (numero ? '' : product.shirt || '');
  if (nombre.length > 11) nombre = nombre.slice(0, 11);
  return { numero, nombre };
}

/** Degradados y textura compartidos por todos los dibujos (se renderizan una sola vez en App). */
export function JerseyDefs() {
  return (
    <svg width="0" height="0" style={{ position: 'absolute' }} aria-hidden="true">
      <defs>
        <linearGradient id="volumen" x1="0" y1="0" x2="1" y2="0">
          <stop offset="0" stopColor="#000" stopOpacity=".22" />
          <stop offset=".22" stopColor="#000" stopOpacity="0" />
          <stop offset=".5" stopColor="#fff" stopOpacity=".06" />
          <stop offset=".78" stopColor="#000" stopOpacity="0" />
          <stop offset="1" stopColor="#000" stopOpacity=".22" />
        </linearGradient>
        <pattern id="trama" width="4" height="4" patternUnits="userSpaceOnUse">
          <circle cx="1" cy="1" r=".55" fill="#000" opacity=".12" />
        </pattern>
        <linearGradient id="brillo" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#fff" stopOpacity=".22" />
          <stop offset=".5" stopColor="#fff" stopOpacity="0" />
          <stop offset="1" stopColor="#000" stopOpacity=".18" />
        </linearGradient>
      </defs>
    </svg>
  );
}

function Jersey({ product }) {
  const rawId = useId();
  const uid = `cc${rawId.replace(/[^a-zA-Z0-9]/g, '')}`;
  const c = coloresDe(product);
  const d = datosDorso(product);
  const futbol = /FUT/.test(product.type || '');
  const key = claveEquipo(product);
  const dz = futbol && !esVariante(product) ? (DISENOS[key] || {}) : {};

  const cuerpo = futbol
    ? 'M62 14 Q100 36 138 14 L188 40 L170 88 L150 78 L150 228 Q100 236 50 228 L50 78 L30 88 L12 40 Z'
    : 'M64 10 Q100 44 136 10 L156 14 Q158 62 178 80 L178 228 Q100 236 22 228 L22 80 Q42 62 44 14 Z';

  let patron = null;
  if (dz.t === 'rayas') {
    patron = Array.from({ length: 10 }, (_, i) => (
      <rect key={i} x={-10 + i * 22} y="0" width="11" height="240" fill={dz.c[1]} />
    ));
  } else if (dz.t === 'banda') {
    patron = <rect x="-40" y="104" width="300" height="36" fill={c[1]} transform="rotate(36 100 120)" />;
  } else if (dz.t === 'franja') {
    patron = <rect x="0" y="112" width="200" height="38" fill={c[1]} />;
  } else if (dz.t === 'aros') {
    patron = Array.from({ length: 10 }, (_, i) => (
      <rect key={i} x="0" y={i * 26} width="200" height="13" fill={dz.c[1]} />
    ));
  } else if (dz.t === 'franja-v') {
    patron = <rect x="72" y="0" width="56" height="248" fill={c[1]} />;
  } else if (dz.t === 'v') {
    patron = <path d="M40 30 L100 120 L160 30 L160 58 L100 148 L40 58Z" fill={c[1]} />;
  } else if (dz.t === 'pecho') {
    patron = <rect x="0" y="40" width="200" height="16" fill={c[2]} opacity=".9" />;
  }

  const base = (dz.t === 'rayas' || dz.t === 'aros') ? dz.c[0] : c[0];

  const detalles = futbol ? (
    <>
      <path d="M186 44 L171 84 M14 44 L29 84" stroke={c[2]} strokeWidth="7" strokeLinecap="round" fill="none" />
      <path d="M70 13 Q100 32 130 13 Q100 24 70 13Z" fill="rgba(0,0,0,.35)" />
      <path d="M62 14 Q100 36 138 14" fill="none" stroke={c[2]} strokeWidth="7" strokeLinecap="round" />
    </>
  ) : (
    <>
      <path d="M64 10 Q100 44 136 10 M156 14 Q158 62 178 80 M44 14 Q42 62 22 80" fill="none" stroke={c[2]} strokeWidth="6" strokeLinecap="round" />
      <path d="M72 12 Q100 36 128 12 Q100 26 72 12Z" fill="rgba(0,0,0,.3)" />
      <rect x="22" y="96" width="7" height="134" fill={c[1]} opacity=".85" />
      <rect x="171" y="96" width="7" height="134" fill={c[1]} opacity=".85" />
    </>
  );

  const striped = dz.t === 'rayas' || dz.t === 'aros';
  let numCol = striped ? (key === 'ARGENTINA' || key === 'RACING' ? '#1B1429' : '#FFFFFF') : c[1];
  let numBorde = striped ? (key === 'ARGENTINA' || key === 'RACING' ? '#FFFFFF' : '#141414') : c[2];
  if (dz.t === 'franja' || dz.t === 'banda') numBorde = c[0];

  return (
    <svg className="camiseta" viewBox="0 0 200 248" role="img" aria-label={product.name}>
      <defs>
        <clipPath id={uid}><path d={cuerpo} /></clipPath>
      </defs>
      <ellipse cx="100" cy="238" rx="74" ry="7" fill="rgba(20,10,40,.14)" />
      <g clipPath={`url(#${uid})`}>
        <rect width="200" height="248" fill={base} />
        {patron}
        <rect width="200" height="248" fill="url(#volumen)" />
        <rect width="200" height="248" fill="url(#brillo)" opacity=".55" />
        <rect width="200" height="248" fill="url(#trama)" opacity=".5" />
      </g>
      <path d={cuerpo} fill="none" stroke="rgba(0,0,0,.2)" strokeWidth="1.5" />
      {detalles}
      {d.nombre ? (
        <text className="nombre-dorso" x="100" y={d.numero ? 92 : 134} textAnchor="middle"
              fontSize={d.numero ? 22 : 30} fill={numCol} stroke={numBorde} strokeWidth="1" paintOrder="stroke">
          {d.nombre}
        </text>
      ) : null}
      {d.numero ? (
        <text className="numero-dorso" x="100" y={d.numero.length > 2 ? 184 : 196} textAnchor="middle"
              fontSize={d.numero.length > 2 ? 78 : 104} fill={numCol} stroke={numBorde} strokeWidth="3" paintOrder="stroke">
          {d.numero}
        </text>
      ) : null}
    </svg>
  );
}

/**
 * Foto del producto con respaldo automático:
 *   - sin fotos → dibujo de camiseta;
 *   - si la foto no carga → dibujo de camiseta;
 *   - "second" muestra la segunda foto al pasar el mouse (clase .segunda).
 */
export default function ProductImage({ product, size = 600, second = false, className = '' }) {
  const [failed, setFailed] = useState(false);
  const [failedSecond, setFailedSecond] = useState(false);
  const images = product.images || [];

  if (!images.length || failed) return <Jersey product={product} />;

  return (
    <>
      <img
        className={className}
        src={thumb(images[0], size)}
        alt={product.name}
        loading="lazy"
        onError={() => setFailed(true)}
      />
      {second && images[1] && !failedSecond ? (
        <img
          className={`segunda ${className}`.trim()}
          src={thumb(images[1], size)}
          alt=""
          loading="lazy"
          onError={() => setFailedSecond(true)}
        />
      ) : null}
    </>
  );
}
