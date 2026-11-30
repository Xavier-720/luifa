import ImageField from './ImageField';

/** Textos de ayuda para los campos más importantes del contenido. */
const HELP = {
  enabled: 'Mostrar u ocultar esta sección en la tienda.',
  image: 'Imagen de fondo o principal. Podés pegar una URL o subir un archivo.',
  logo: 'Logo de la marca. Podés pegar una URL o subir un archivo.',
  href: 'Link interno (#catalogo, #mystery-sec, #como) o una URL completa.',
  icon: 'Ícono: truck, card, exchange, chat, whatsapp, instagram, star, gift, shirt…',
  whatsapp: 'Número con código de país y solo dígitos. Ej: 5493731652931.',
  whatsappDisplay: 'Cómo se muestra el número en la página.',
  instagram: 'Usuario de Instagram, sin el @.',
  text: 'Texto que se muestra en la página.',
  title: 'Título visible.',
  subtitle: 'Texto debajo del título.',
  price: 'Precio en pesos.',
  label: 'Texto del botón o link.',
  strong: 'Parte del texto que se muestra en negrita.',
  before: 'Texto antes de la parte en negrita.',
  after: 'Texto después de la parte en negrita.',
  words: 'Palabras que se buscan en el nombre, equipo, versión o descripción del producto.',
};

const IMAGE_KEYS = new Set(['image', 'logo']);
const LONG_KEYS = new Set([
  'description', 'text', 'lead', 'answer', 'note', 'notes', 'legal', 'whatsappMessage',
  'subtitle', 'condition', 'sizeNote', 'message', 'imageAlt',
]);

/** "titleAccent" → "Title accent"; "noTeam1" → "No team1". */
export function humanize(key) {
  const text = String(key)
    .replace(/([a-z0-9])([A-Z])/g, '$1 $2')
    .replace(/[_-]+/g, ' ')
    .trim();
  return text.charAt(0).toUpperCase() + text.slice(1);
}

/** Crea un valor vacío con la misma forma que el original (para "Agregar"). */
function emptyLike(value) {
  if (Array.isArray(value)) return [];
  if (value && typeof value === 'object') {
    return Object.fromEntries(Object.entries(value).map(([key, child]) => [key, emptyLike(child)]));
  }
  if (typeof value === 'boolean') return false;
  if (typeof value === 'number') return 0;
  return '';
}

/** Editor recursivo: recorre objetos, listas, textos, números y sí/no. */
export default function ContentNode({ name = '', value, onChange, depth = 0 }) {
  if (Array.isArray(value)) {
    return (
      <div className="adm-array">
        {value.map((item, index) => (
          <div className="adm-array-item" key={index}>
            <div className="adm-array-head">
              <strong>{humanize(name)} {index + 1}</strong>
              <div className="adm-array-actions">
                <button type="button" title="Subir" disabled={index === 0}
                        onClick={() => onChange(move(value, index, index - 1))}>↑</button>
                <button type="button" title="Bajar" disabled={index === value.length - 1}
                        onClick={() => onChange(move(value, index, index + 1))}>↓</button>
                <button type="button" title="Eliminar"
                        onClick={() => onChange(value.filter((_, position) => position !== index))}>✕</button>
              </div>
            </div>
            <ContentNode
              name={name}
              value={item}
              depth={depth + 1}
              onChange={(next) => onChange(value.map((current, position) => (position === index ? next : current)))}
            />
          </div>
        ))}
        <button
          type="button"
          className="adm-btn sec small adm-add-row"
          onClick={() => onChange([...value, emptyLike(value[0])])}
        >
          + Agregar
        </button>
      </div>
    );
  }

  if (value && typeof value === 'object') {
    return (
      <div className={depth ? 'adm-node-object' : 'adm-grid'}>
        {Object.entries(value).map(([key, child]) => {
          const update = (next) => onChange({ ...value, [key]: next });
          if (IMAGE_KEYS.has(key)) {
            return <ImageField key={key} title={humanize(key)} value={child || ''} onChange={update} hint={HELP[key]} />;
          }
          return (
            <div className="adm-field" key={key}>
              <span>{humanize(key)}</span>
              <ContentNode name={key} value={child} depth={depth + 1} onChange={update} />
              {HELP[key] ? <small>{HELP[key]}</small> : null}
            </div>
          );
        })}
      </div>
    );
  }

  if (typeof value === 'boolean') {
    return (
      <label className="adm-check">
        <input type="checkbox" checked={value} onChange={(event) => onChange(event.target.checked)} />
        {value ? 'Sí' : 'No'}
      </label>
    );
  }

  if (typeof value === 'number') {
    return <input className="adm-input" type="number" value={value}
                  onChange={(event) => onChange(Number(event.target.value))} />;
  }

  const text = value == null ? '' : String(value);
  const long = LONG_KEYS.has(name) || text.length > 90;

  if (long) {
    return <textarea className="adm-textarea" value={text} onChange={(event) => onChange(event.target.value)} />;
  }

  return <input className="adm-input" value={text} onChange={(event) => onChange(event.target.value)} />;
}

function move(list, from, to) {
  if (to < 0 || to >= list.length) return list;
  const next = [...list];
  const [item] = next.splice(from, 1);
  next.splice(to, 0, item);
  return next;
}
