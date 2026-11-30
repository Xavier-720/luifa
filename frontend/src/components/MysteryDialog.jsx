import { useEffect, useRef, useState } from 'react';
import { ALL_SIZES, STORAGE } from '../config';
import { shopApi } from '../api/endpoints';
import { useCatalog } from '../context/CatalogContext';
import { useUI } from '../context/UIContext';
import { money, plural, waLink } from '../utils';
import Icon from './Icons';

/** Lee los datos de contacto que el cliente ya cargó en un pedido anterior. */
function savedCustomer() {
  try {
    const value = JSON.parse(localStorage.getItem(STORAGE.data) || '{}');
    return value && typeof value === 'object' ? value : {};
  } catch {
    return {};
  }
}

/** Formulario de una Mystery Box: pack, tipo, talle, preferencias y datos de contacto. */
export default function MysteryDialog() {
  const { content, mysteryBoxes } = useCatalog();
  const { dialog, closeDialog } = useUI();
  const open = dialog?.type === 'mystery';
  const mystery = content.mystery;

  const ref = useRef(null);
  const sizesRef = useRef(null);
  const [packId, setPackId] = useState(null);
  const [type, setType] = useState('');
  const [size, setSize] = useState('');
  const [style, setStyle] = useState('');
  const [noTeam1, setNoTeam1] = useState('');
  const [noTeam2, setNoTeam2] = useState('');
  const [name, setName] = useState('');
  const [city, setCity] = useState('');
  const [delivery, setDelivery] = useState('');
  const [notes, setNotes] = useState('');
  const [missing, setMissing] = useState(false);

  // Cada vez que se abre, se elige el pack pedido (o el destacado) y se recuperan los datos guardados.
  useEffect(() => {
    if (!open) return;
    const saved = savedCustomer();
    const preferred = mysteryBoxes.find((box) => box.id === dialog.packId)
      || mysteryBoxes.find((box) => box.featured)
      || mysteryBoxes[0];
    setPackId(preferred?.id ?? null);
    setType(mystery?.types?.[0] || '');
    setSize('');
    setStyle(mystery?.styles?.[0] || '');
    setNoTeam1('');
    setNoTeam2('');
    setName(saved.name || '');
    setCity(saved.city || '');
    setDelivery(saved.delivery || content.deliveryOptions?.[0] || '');
    setNotes('');
    setMissing(false);
  }, [open]); // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    if (open && mysteryBoxes.length && !el.open) el.showModal();
    else if ((!open || !mysteryBoxes.length) && el.open) el.close();
  }, [open, mysteryBoxes.length]);

  const pack = mysteryBoxes.find((box) => box.id === packId) || mysteryBoxes[0] || null;

  const summary = pack
    ? `${plural(pack.qty, 'camiseta')}${type ? ` de ${type.toLowerCase()}` : ''}${size ? ` · talle ${size}` : ''}`
    : '';

  const message = pack ? [
    'Hola! Quiero una Mystery Box:',
    '',
    `• ${plural(pack.qty, 'camiseta')}${type ? ` de ${type}` : ''} — Talle ${size || '?'} — ${money(pack.price)}`,
    style ? `Estilo: ${style}` : '',
    noTeam1 || noTeam2 ? `NO quiero: ${[noTeam1, noTeam2].filter(Boolean).join(', ')}` : '',
    '',
    name ? `Nombre: ${name}` : '',
    delivery ? `Entrega: ${delivery}${city ? ` (${city})` : ''}` : city ? `Localidad: ${city}` : '',
    notes ? `Comentario: ${notes}` : '',
  ].filter((line) => line !== '').join('\n') : '';

  /** Guarda el pedido en el panel y deja que el link abra WhatsApp. */
  const send = (event) => {
    if (!pack) return;
    if (!size) {
      event.preventDefault();
      setMissing(true);
      sizesRef.current?.scrollIntoView({ behavior: 'smooth', block: 'center' });
      return;
    }

    try {
      localStorage.setItem(STORAGE.data, JSON.stringify({ name, city, delivery }));
    } catch { /* modo privado */ }

    const note = [
      type ? `Tipo: ${type}` : '',
      style ? `Estilo: ${style}` : '',
      noTeam1 || noTeam2 ? `NO quiere: ${[noTeam1, noTeam2].filter(Boolean).join(', ')}` : '',
      delivery ? `Entrega: ${delivery}` : '',
      city ? `Localidad: ${city}` : '',
      notes ? `Comentario: ${notes}` : '',
    ].filter(Boolean).join(' · ');

    // El pedido se registra en el panel aunque el cliente después no envíe el mensaje.
    shopApi.createOrder({
      customerName: name.trim() || 'Sin nombre',
      delivery,
      city,
      notes,
      items: [{ mysteryBoxId: pack.id, quantity: pack.qty, note }],
    }).catch(() => { /* si falla, el pedido igual se cierra por WhatsApp */ });
  };

  const close = () => closeDialog();

  return (
    <dialog
      className="mx"
      ref={ref}
      onClose={close}
      onClick={(event) => { if (event.target === ref.current) ref.current.close(); }}
      aria-labelledby="mx-titulo"
    >
      <div className="mx-cab">
        <div>
          <h2 id="mx-titulo">{mystery.modalTitle}</h2>
          <p>{mystery.modalText}</p>
        </div>
        <button className="cerrar" type="button" onClick={() => ref.current?.close()} aria-label="Cerrar">
          <Icon name="close" />
        </button>
      </div>

      <form className="mx-cuerpo" autoComplete="on" onSubmit={(event) => event.preventDefault()}>
        <fieldset>
          <legend>{mystery.packLegend}</legend>
          <div className="opciones packs">
            {mysteryBoxes.map((box) => (
              <div key={box.id} style={{ display: 'contents' }}>
                <input
                  type="radio"
                  name="mx-pack"
                  id={`mx-pack-${box.id}`}
                  value={box.id}
                  checked={packId === box.id}
                  onChange={() => setPackId(box.id)}
                />
                <label htmlFor={`mx-pack-${box.id}`}>
                  <b className="num">{money(box.price)}</b>
                  {plural(box.qty, 'camiseta')}
                  <small className="num">
                    {box.qty > 1 ? `${money(box.price / box.qty)} c/u` : 'Para probar'}
                  </small>
                </label>
              </div>
            ))}
          </div>
        </fieldset>

        {mystery.types?.length ? (
          <fieldset>
            <legend>{mystery.typeLegend}</legend>
            <div className="opciones">
              {mystery.types.map((option, index) => (
                <div key={option} style={{ display: 'contents' }}>
                  <input
                    type="radio"
                    name="mx-type"
                    id={`mx-type-${index}`}
                    value={option}
                    checked={type === option}
                    onChange={() => setType(option)}
                  />
                  <label htmlFor={`mx-type-${index}`}>{option}</label>
                </div>
              ))}
            </div>
          </fieldset>
        ) : null}

        <fieldset ref={sizesRef}>
          <legend>{mystery.sizeLegend}</legend>
          <div className={`opciones talles${missing ? ' falta' : ''}`}>
            {ALL_SIZES.map((option) => (
              <div key={option} style={{ display: 'contents' }}>
                <input
                  type="radio"
                  name="mx-size"
                  id={`mx-size-${option}`}
                  value={option}
                  checked={size === option}
                  onChange={() => { setSize(option); setMissing(false); }}
                />
                <label htmlFor={`mx-size-${option}`}>{option}</label>
              </div>
            ))}
          </div>
        </fieldset>

        <fieldset>
          <legend>{mystery.preferencesLegend} <small>({mystery.optional})</small></legend>
          {mystery.styles?.length ? (
            <div className="opciones">
              {mystery.styles.map((option, index) => (
                <div key={option} style={{ display: 'contents' }}>
                  <input
                    type="radio"
                    name="mx-style"
                    id={`mx-style-${index}`}
                    value={option}
                    checked={style === option}
                    onChange={() => setStyle(option)}
                  />
                  <label htmlFor={`mx-style-${index}`}>{option}</label>
                </div>
              ))}
            </div>
          ) : null}
          <div className="mx-dos" style={{ marginTop: 6 }}>
            <input type="text" maxLength={40} placeholder={mystery.noTeam1}
                   aria-label={mystery.noTeam1} value={noTeam1} onChange={(event) => setNoTeam1(event.target.value)} />
            <input type="text" maxLength={40} placeholder={mystery.noTeam2}
                   aria-label={mystery.noTeam2} value={noTeam2} onChange={(event) => setNoTeam2(event.target.value)} />
          </div>
        </fieldset>

        <fieldset>
          <legend>{mystery.dataLegend}</legend>
          <div className="mx-dos">
            <input type="text" name="nombre" maxLength={60} placeholder={mystery.namePlaceholder}
                   aria-label={mystery.namePlaceholder} value={name} onChange={(event) => setName(event.target.value)} />
            <input type="text" maxLength={60} placeholder={mystery.cityPlaceholder}
                   aria-label={mystery.cityPlaceholder} value={city} onChange={(event) => setCity(event.target.value)} />
          </div>
          <select aria-label={mystery.deliveryLabel} value={delivery} onChange={(event) => setDelivery(event.target.value)}>
            {content.deliveryOptions.map((option) => <option key={option} value={option}>{option}</option>)}
          </select>
          <textarea maxLength={200} placeholder={mystery.notesPlaceholder} aria-label="Comentario"
                    value={notes} onChange={(event) => setNotes(event.target.value)} />
        </fieldset>
      </form>

      <div className="mx-pie">
        <div className="total">
          <span>{summary || mystery.summaryLabel}</span>
          <b className="num">{money(pack?.price || 0)}</b>
        </div>
        <a
          className="btn btn-wa"
          href={waLink(content.contact.whatsapp, message)}
          target="_blank"
          rel="noopener noreferrer"
          aria-disabled={size ? 'false' : 'true'}
          onClick={send}
        >
          <Icon name="whatsapp" />
          {mystery.sendLabel}
        </a>
        {!size ? <p className="mx-falta">{mystery.missingText}</p> : null}
        {mystery.condition ? <p className="mx-cond">{mystery.condition}</p> : null}
      </div>
    </dialog>
  );
}
