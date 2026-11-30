import { useEffect, useMemo, useState } from 'react';
import { adminApi } from '../../api/endpoints';
import { useCatalog } from '../../context/CatalogContext';
import { useUI } from '../../context/UIContext';
import ContentNode, { humanize } from './ContentEditor';

// Orden y nombres amigables de las secciones del contenido.
const SECTION_ORDER = [
  'brand', 'announcement', 'header', 'hero', 'benefits', 'catalog', 'suggestions', 'categories',
  'mystery', 'opinions', 'howTo', 'footer', 'contact', 'paymentMethods', 'deliveryOptions', 'labels',
];

const SECTION_TITLES = {
  brand: 'Marca y logo',
  announcement: 'Barra de anuncios',
  header: 'Encabezado',
  hero: 'Portada (imagen de fondo y textos)',
  benefits: 'Beneficios',
  catalog: 'Catálogo (títulos y filtros)',
  suggestions: 'Accesos rápidos',
  categories: 'Categorías destacadas',
  mystery: 'Mystery Box',
  opinions: 'Opiniones de clientes',
  howTo: 'Cómo comprar, talles y preguntas',
  footer: 'Pie de página',
  contact: 'Contacto y WhatsApp',
  paymentMethods: 'Medios de pago',
  deliveryOptions: 'Opciones de entrega',
  labels: 'Textos de botones y avisos',
};

function Accordion({ title, subtitle, open, onToggle, children }) {
  return (
    <div className="adm-accordion">
      <button
        type="button"
        onClick={onToggle}
        aria-expanded={open}
        style={{
          width: '100%', border: 0, background: 'transparent', cursor: 'pointer', textAlign: 'left',
          padding: '12px 14px', display: 'flex', alignItems: 'center', justifyContent: 'space-between',
          gap: 10, font: 'inherit', fontWeight: 700, color: 'var(--ink)',
        }}
      >
        <span>
          {title}
          {subtitle ? <small style={{ display: 'block', fontWeight: 500, color: 'var(--ink-3)', fontSize: 12 }}>{subtitle}</small> : null}
        </span>
        <span style={{ fontFamily: 'var(--f-display)', fontSize: 22, color: 'var(--purple-ink)' }}>{open ? '−' : '+'}</span>
      </button>
      {open ? <div className="adm-accordion-body">{children}</div> : null}
    </div>
  );
}

/**
 * Pestaña "Contenido": edita TODO lo que se ve en la tienda.
 * Tiene dos modos: formulario guiado (recorre el JSON campo por campo) y JSON crudo (control total).
 */
export default function ContentTab({ onSaved }) {
  const { content } = useCatalog();
  const { showToast } = useUI();

  const [draft, setDraft] = useState(content);
  const [mode, setMode] = useState('form');
  const [jsonText, setJsonText] = useState(() => JSON.stringify(content, null, 2));
  const [jsonError, setJsonError] = useState('');
  const [busy, setBusy] = useState(false);
  const [open, setOpen] = useState({ brand: true, hero: true });

  // Si el contenido se recarga (por ejemplo al guardar), se sincroniza el borrador.
  useEffect(() => {
    setDraft(content);
    setJsonText(JSON.stringify(content, null, 2));
  }, [content]);

  const keys = useMemo(() => {
    const all = Object.keys(draft || {});
    return [
      ...SECTION_ORDER.filter((key) => all.includes(key)),
      ...all.filter((key) => !SECTION_ORDER.includes(key)),
    ];
  }, [draft]);

  const dirty = JSON.stringify(draft) !== JSON.stringify(content);

  const update = (key, value) => setDraft((current) => ({ ...current, [key]: value }));

  const switchMode = (next) => {
    if (next === mode) return;
    if (next === 'json') {
      setJsonText(JSON.stringify(draft, null, 2));
      setJsonError('');
    } else {
      try {
        const parsed = JSON.parse(jsonText);
        if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) throw new Error('El JSON debe ser un objeto.');
        setDraft(parsed);
        setJsonError('');
      } catch (error) {
        setJsonError(`JSON inválido: ${error.message}`);
        return;
      }
    }
    setMode(next);
  };

  const save = async () => {
    let payload = draft;
    if (mode === 'json') {
      try {
        payload = JSON.parse(jsonText);
        if (!payload || typeof payload !== 'object' || Array.isArray(payload)) throw new Error('El JSON debe ser un objeto.');
      } catch (error) {
        setJsonError(`JSON inválido: ${error.message}`);
        return;
      }
    }

    setBusy(true);
    setJsonError('');
    try {
      const saved = await adminApi.saveContent(payload);
      setDraft(saved);
      setJsonText(JSON.stringify(saved, null, 2));
      showToast('Contenido guardado ✓');
      onSaved?.();
    } catch (error) {
      showToast(error.message);
    } finally {
      setBusy(false);
    }
  };

  const reload = () => {
    setDraft(content);
    setJsonText(JSON.stringify(content, null, 2));
    setJsonError('');
    showToast('Se recargó el contenido guardado');
  };

  return (
    <>
      <h2 className="adm-section-title">Contenido de la tienda</h2>
      <p className="adm-hint">
        Acá se edita todo lo visible: imagen de portada, textos, secciones, botones, opiniones, preguntas,
        medios de pago y datos de contacto. Los productos y las Mystery Boxes se editan en sus propias pestañas.
      </p>

      <div style={{ display: 'flex', alignItems: 'center', gap: 10, flexWrap: 'wrap' }}>
        <div className="adm-tabs" style={{ marginBottom: 0 }}>
          <button type="button" className={mode === 'form' ? 'active' : ''} onClick={() => switchMode('form')}>Formulario</button>
          <button type="button" className={mode === 'json' ? 'active' : ''} onClick={() => switchMode('json')}>JSON completo</button>
        </div>
        {dirty ? <span className="adm-pill gold">Cambios sin guardar</span> : <span className="adm-pill ok">Todo guardado</span>}
      </div>

      <div className="adm-actions" style={{ marginTop: 12 }}>
        <button type="button" className="adm-btn" onClick={save} disabled={busy}>
          {busy ? 'Guardando…' : 'Guardar cambios'}
        </button>
        <button type="button" className="adm-btn sec" onClick={reload} disabled={busy}>Recargar guardado</button>
      </div>

      {jsonError ? <p className="adm-error" role="alert">{jsonError}</p> : null}

      {mode === 'json' ? (
        <>
          <p className="adm-hint" style={{ marginTop: 14 }}>
            Modo avanzado: podés editar cualquier valor, agregar secciones nuevas o copiar/pegar todo el contenido.
            Al guardar, la tienda se actualiza.
          </p>
          <textarea
            className="adm-textarea code"
            value={jsonText}
            onChange={(event) => setJsonText(event.target.value)}
            spellCheck={false}
          />
        </>
      ) : (
        <div style={{ marginTop: 16 }}>
          {keys.map((key) => (
            <Accordion
              key={key}
              title={SECTION_TITLES[key] || humanize(key)}
              subtitle={`${key} · ${Array.isArray(draft[key]) ? `${draft[key].length} elementos` : 'sección'}`}
              open={!!open[key]}
              onToggle={() => setOpen((current) => ({ ...current, [key]: !current[key] }))}
            >
              <ContentNode name={key} value={draft[key]} onChange={(value) => update(key, value)} />
            </Accordion>
          ))}
        </div>
      )}

      <div className="adm-actions end" style={{ marginTop: 20 }}>
        <button type="button" className="adm-btn" onClick={save} disabled={busy}>
          {busy ? 'Guardando…' : 'Guardar cambios'}
        </button>
      </div>
    </>
  );
}
