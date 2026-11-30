import { useEffect, useRef, useState } from 'react';
import { STORAGE } from '../config';
import { shopApi } from '../api/endpoints';
import { useCart } from '../context/CartContext';
import { useCatalog } from '../context/CatalogContext';
import { useUI } from '../context/UIContext';
import { copyText, money, titleCase, waLink } from '../utils';
import Icon from './Icons';
import Payments from './Payments';
import ProductImage from './ProductImage';

/** Lee los datos de entrega que el cliente ya había cargado. */
function savedCustomer() {
  try {
    const value = JSON.parse(localStorage.getItem(STORAGE.data) || '{}');
    return value && typeof value === 'object' ? value : {};
  } catch {
    return {};
  }
}

/** Carrito lateral: renglones del pedido, datos de entrega, total y envío por WhatsApp. */
export default function CartDialog() {
  const { content } = useCatalog();
  const { lines, units, total, changeQty, remove } = useCart();
  const { dialog, closeDialog, showToast } = useUI();
  const labels = content.labels;

  const open = dialog?.type === 'cart';
  const ref = useRef(null);

  const [name, setName] = useState('');
  const [delivery, setDelivery] = useState('');
  const [city, setCity] = useState('');
  const [notes, setNotes] = useState('');

  // Al abrir se recuperan los datos guardados (los mismos que usa la Mystery Box).
  useEffect(() => {
    if (!open) return;
    const saved = savedCustomer();
    setName(saved.name || '');
    setDelivery(saved.delivery || content.deliveryOptions?.[0] || '');
    setCity(saved.city || '');
    setNotes(saved.notes || '');
  }, [open]); // eslint-disable-line react-hooks/exhaustive-deps

  // Guarda los datos a medida que se escriben, para no perderlos si se cierra la ventana.
  useEffect(() => {
    if (!open) return;
    try {
      localStorage.setItem(STORAGE.data, JSON.stringify({ name, delivery, city, notes }));
    } catch { /* modo privado */ }
  }, [open, name, delivery, city, notes]);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    if (open && !el.open) el.showModal();
    else if (!open && el.open) el.close();
  }, [open]);

  const validLines = lines.filter((line) => line.ok && line.product);
  const hasItems = validLines.length > 0;

  const text = [
    'Hola! Quiero hacer este pedido en Luifa Camisetas:',
    '',
    ...validLines.map((line) => (
      `• ${titleCase(line.product.name)} — Talle ${line.size} ×${line.qty} — ${money(line.subtotal)} (cód. ${line.product.code})`
    )),
    '',
    `Total: ${money(total)}`,
    name.trim() ? `Nombre: ${name.trim()}` : '',
    delivery ? `Entrega: ${delivery}${city.trim() ? ` (${city.trim()})` : ''}` : city.trim() ? `Localidad: ${city.trim()}` : '',
    notes.trim() ? `Comentario: ${notes.trim()}` : '',
  ].filter((line, index) => line !== '' || index === 1).join('\n');

  /** Registra el pedido en el panel; WhatsApp sigue siendo el canal de confirmación. */
  const send = (event) => {
    if (!hasItems) {
      event.preventDefault();
      return;
    }
    shopApi.createOrder({
      customerName: name.trim() || 'Sin nombre',
      delivery,
      city: city.trim(),
      notes: notes.trim(),
      items: validLines.map((line) => ({
        productId: line.product.id,
        size: line.size,
        quantity: line.qty,
      })),
    }).catch(() => { /* si el panel no responde, el pedido se cierra igual por WhatsApp */ });
  };

  const copyOrder = async () => {
    const ok = await copyText(text);
    showToast(ok ? labels.cartCopied : labels.cartCopyError);
  };

  const close = () => closeDialog();

  return (
    <dialog
      className="pedido"
      ref={ref}
      onClose={close}
      onClick={(event) => { if (event.target === ref.current) ref.current.close(); }}
      aria-labelledby="pedido-titulo"
    >
      <div className="pedido-cab">
        <h2 id="pedido-titulo">
          {labels.cartTitle}
          {units > 0 ? <small>{units} camiseta{units === 1 ? '' : 's'}</small> : null}
        </h2>
        <button className="cerrar" type="button" onClick={() => ref.current?.close()} aria-label="Cerrar">
          <Icon name="close" />
        </button>
      </div>

      <div className="pedido-cuerpo">
        {lines.length === 0 ? (
          <div className="vacio">
            <h2>{labels.cartEmptyTitle}</h2>
            <p>{labels.cartEmptyText}</p>
            <button
              className="btn btn-pri"
              type="button"
              onClick={() => {
                close();
                document.getElementById('catalogo')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
              }}
            >
              {labels.cartEmptyButton}
            </button>
          </div>
        ) : (
          <>
            {lines.map((line, index) => {
              const product = line.product || {
                name: 'Camiseta ya no disponible',
                code: line.code,
                images: [],
                type: 'FUTBOL',
                shirt: '',
                numberName: '',
              };
              return (
                <div className="item" key={`${line.code}-${line.size}-${index}`}>
                  <div className="item-foto"><ProductImage product={product} size={200} /></div>
                  <div>
                    <div className="item-nombre">{titleCase(product.name)}</div>
                    <div className="item-meta">
                      Talle {line.size}
                      {line.product ? ` · ${money(line.product.price)} c/u` : ''}
                    </div>
                    <div className="cantidad">
                      <button type="button" onClick={() => changeQty(index, -1)} aria-label="Una menos">−</button>
                      <output className="num">{line.qty}</output>
                      <button type="button" onClick={() => changeQty(index, 1)} aria-label="Una más">+</button>
                    </div>
                  </div>
                  <div>
                    <div className="item-precio num">{line.product ? money(line.subtotal) : ''}</div>
                    <button className="quitar" type="button" onClick={() => remove(index)}>{labels.removeLabel}</button>
                  </div>
                  {line.ok ? null : <div className="item-aviso">{labels.stockChanged}</div>}
                </div>
              );
            })}

            <form className="datos-envio" autoComplete="on" onSubmit={(event) => event.preventDefault()}>
              <h3>{labels.cartFormTitle}</h3>
              <label htmlFor="d-nombre">
                {labels.nameLabel}
                <input id="d-nombre" name="nombre" type="text" placeholder={labels.namePlaceholder}
                       value={name} onChange={(event) => setName(event.target.value)} />
              </label>
              <label htmlFor="d-entrega">
                {labels.deliveryLabel}
                <select id="d-entrega" name="entrega" value={delivery} onChange={(event) => setDelivery(event.target.value)}>
                  {content.deliveryOptions.map((option) => <option key={option} value={option}>{option}</option>)}
                </select>
              </label>
              <label htmlFor="d-zona">
                {labels.cityLabel}
                <input id="d-zona" name="zona" type="text" placeholder={labels.cityPlaceholder}
                       value={city} onChange={(event) => setCity(event.target.value)} />
              </label>
              <label htmlFor="d-nota">
                {labels.notesLabel}
                <textarea id="d-nota" name="nota" placeholder={labels.notesPlaceholder}
                          value={notes} onChange={(event) => setNotes(event.target.value)} />
              </label>
            </form>
          </>
        )}
      </div>

      {hasItems ? (
        <div className="pedido-pie">
          <div className="total">
            <span>{labels.cartTotal}</span>
            <b className="num">{money(total)}</b>
          </div>
          <a className="btn btn-wa" href={waLink(content.contact.whatsapp, text)} target="_blank"
             rel="noopener noreferrer" onClick={send} aria-disabled={hasItems ? 'false' : 'true'}>
            <Icon name="whatsapp" />
            {labels.cartSend}
          </a>
          <button className="btn btn-sec btn-chico" type="button" onClick={copyOrder}>{labels.cartCopy}</button>
          <Payments />
          <p className="pie-nota">{labels.cartNote}</p>
        </div>
      ) : null}
    </dialog>
  );
}
