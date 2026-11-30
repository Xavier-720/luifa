import { useId, useState } from 'react';
import { ALL_SIZES, PRODUCT_TYPES } from '../../config';
import { money, productToRequest } from '../../utils';
import ImageField from './ImageField';

const BLANK = {
  code: '',
  name: '',
  type: 'FUTBOL',
  shirt: '',
  numberName: '',
  version: '',
  description: '',
  price: '',
  listPrice: '',
  images: [''],
  sizes: ['S', 'M', 'L', 'XL'],
  lastUnits: [],
  soldOut: false,
  featured: false,
  active: true,
};

/** Convierte un producto de la API en los valores (texto) del formulario. */
function fromProduct(product) {
  return {
    code: product.code || '',
    name: product.name || '',
    type: product.type || 'FUTBOL',
    shirt: product.shirt || '',
    numberName: product.numberName || '',
    version: product.version || '',
    description: product.description || '',
    price: String(product.price || ''),
    listPrice: product.listPrice ? String(product.listPrice) : '',
    images: product.images?.length ? [...product.images] : [''],
    sizes: [...(product.sizes || [])],
    lastUnits: [...(product.lastUnits || [])],
    soldOut: !!product.soldOut,
    featured: !!product.featured,
    active: product.active !== false,
  };
}

/**
 * Formulario de camiseta. Se usa para crear (pestaña Agregar) y para editar (lista de Productos).
 * Entrega a onSubmit el objeto con el formato exacto que espera la API.
 */
export default function ProductForm({ product, onSubmit, onCancel, submitLabel = 'Guardar', busy = false }) {
  const [form, setForm] = useState(product ? fromProduct(product) : BLANK);
  const [error, setError] = useState('');
  const prefix = useId().replace(/[^a-zA-Z0-9]/g, '');

  const set = (key) => (event) => setForm((current) => ({ ...current, [key]: event.target.value }));
  const flag = (key) => (event) => setForm((current) => ({ ...current, [key]: event.target.checked }));

  const toggleSize = (size) => setForm((current) => {
    const sizes = current.sizes.includes(size)
      ? current.sizes.filter((value) => value !== size)
      : ALL_SIZES.filter((value) => value === size || current.sizes.includes(value));
    return {
      ...current,
      sizes,
      lastUnits: current.lastUnits.filter((value) => sizes.includes(value)),
    };
  });

  const toggleLastUnit = (size) => setForm((current) => ({
    ...current,
    lastUnits: current.lastUnits.includes(size)
      ? current.lastUnits.filter((value) => value !== size)
      : [...current.lastUnits, size],
  }));

  const setImage = (index, value) => setForm((current) => ({
    ...current,
    images: current.images.map((image, position) => (position === index ? value : image)),
  }));

  const addImage = () => setForm((current) => (
    current.images.length >= 8 ? current : { ...current, images: [...current.images, ''] }
  ));

  const removeImage = (index) => setForm((current) => ({
    ...current,
    images: current.images.filter((image, position) => position !== index),
  }));

  const price = Number(form.price) || 0;
  const listPrice = Number(form.listPrice) || 0;
  const discount = listPrice > price && price > 0 ? Math.round((1 - price / listPrice) * 100) : 0;

  const submit = (event) => {
    event.preventDefault();
    if (!form.name.trim()) return setError('El nombre es obligatorio.');
    if (!price || price <= 0) return setError('El precio tiene que ser mayor a 0.');
    if (listPrice && listPrice <= price) return setError('El precio de lista debe ser mayor al precio actual.');

    setError('');
    const sizes = ALL_SIZES.filter((size) => form.sizes.includes(size));
    const request = productToRequest({
      ...form,
      price,
      listPrice: listPrice > price ? listPrice : null,
      sizes,
      lastUnits: sizes.filter((size) => form.lastUnits.includes(size)),
      // Si no hay talles, la camiseta se muestra como agotada.
      soldOut: form.soldOut || sizes.length === 0,
      images: form.images.map((image) => image.trim()).filter(Boolean),
    });
    onSubmit(request);
  };

  const id = (name) => `${prefix}-${name}`;

  return (
    <form onSubmit={submit}>
      <div className="adm-grid">
        <label className="adm-field" htmlFor={id('name')}>
          <span>Nombre *</span>
          <input className="adm-input" id={id('name')} value={form.name} onChange={set('name')}
                 placeholder="Ej: Milan Ronaldo 99 Retro" maxLength={160} />
        </label>

        <label className="adm-field" htmlFor={id('code')}>
          <span>Código <small>(vacío = se genera solo)</small></span>
          <input className="adm-input" id={id('code')} value={form.code} onChange={set('code')}
                 placeholder="010" maxLength={40} />
        </label>

        <label className="adm-field" htmlFor={id('type')}>
          <span>Tipo *</span>
          <select className="adm-select" id={id('type')} value={form.type} onChange={set('type')}>
            {PRODUCT_TYPES.map((type) => (
              <option key={type.value} value={type.value}>{type.label}</option>
            ))}
          </select>
        </label>

        <label className="adm-field" htmlFor={id('version')}>
          <span>Versión</span>
          <input className="adm-input" id={id('version')} value={form.version} onChange={set('version')}
                 placeholder="RETRO, TITULAR, PLAYER…" maxLength={60} />
        </label>

        <label className="adm-field" htmlFor={id('shirt')}>
          <span>Equipo / prenda</span>
          <input className="adm-input" id={id('shirt')} value={form.shirt} onChange={set('shirt')}
                 placeholder="MILAN" maxLength={80} />
        </label>

        <label className="adm-field" htmlFor={id('number')}>
          <span>Nombre y dorsal</span>
          <input className="adm-input" id={id('number')} value={form.numberName} onChange={set('numberName')}
                 placeholder="RONALDO 99" maxLength={80} />
        </label>

        <label className="adm-field" htmlFor={id('price')}>
          <span>Precio actual ($) *</span>
          <input className="adm-input" id={id('price')} type="number" min="1" value={form.price}
                 onChange={set('price')} placeholder="52000" />
        </label>

        <label className="adm-field" htmlFor={id('list')}>
          <span>Precio de lista ($) <small>para mostrar descuento</small></span>
          <input className="adm-input" id={id('list')} type="number" min="1" value={form.listPrice}
                 onChange={set('listPrice')} placeholder="58000" />
        </label>

        <div className="adm-field full">
          <span>Descuento calculado</span>
          <div>
            {discount > 0
              ? <span className="adm-pill gold">−{discount}% · ahorro {money(listPrice - price)}</span>
              : <span className="adm-pill">Sin descuento</span>}
          </div>
        </div>

        <label className="adm-field full" htmlFor={id('desc')}>
          <span>Descripción</span>
          <textarea className="adm-textarea" id={id('desc')} value={form.description}
                    onChange={set('description')} maxLength={2000}
                    placeholder="Temporada, detalles de la tela, etc." />
        </label>

        <div className="adm-field full">
          <span>Talles con stock</span>
          <div className="adm-checks">
            {ALL_SIZES.map((size) => (
              <label key={size}>
                <input type="checkbox" checked={form.sizes.includes(size)} onChange={() => toggleSize(size)} />
                {size}
              </label>
            ))}
          </div>
        </div>

        <div className="adm-field full">
          <span>Últimas unidades (se avisa en la ficha y la tarjeta)</span>
          {form.sizes.length ? (
            <div className="adm-checks">
              {ALL_SIZES.filter((size) => form.sizes.includes(size)).map((size) => (
                <label key={size}>
                  <input type="checkbox" checked={form.lastUnits.includes(size)} onChange={() => toggleLastUnit(size)} />
                  {size}
                </label>
              ))}
            </div>
          ) : <small style={{ color: 'var(--ink-3)' }}>Primero elegí al menos un talle.</small>}
        </div>

        <div className="adm-field full">
          <span>Estado</span>
          <div className="adm-checks" style={{ gap: 14 }}>
            <label><input type="checkbox" checked={form.soldOut} onChange={flag('soldOut')} /> Agotada</label>
            <label><input type="checkbox" checked={form.featured} onChange={flag('featured')} /> Destacada</label>
            <label><input type="checkbox" checked={form.active} onChange={flag('active')} /> Visible en la tienda</label>
          </div>
        </div>

        <div className="adm-field full">
          <span>Fotos (la primera es la principal; la segunda se ve al pasar el mouse)</span>
          <div className="adm-images">
            {form.images.map((image, index) => (
              <div key={index} style={{ display: 'grid', gap: 4 }}>
                <ImageField
                  title={`Foto ${index + 1}`}
                  value={image}
                  onChange={(value) => setImage(index, value)}
                />
                {form.images.length > 1 ? (
                  <button type="button" className="adm-btn ghost small" onClick={() => removeImage(index)}>Quitar foto</button>
                ) : null}
              </div>
            ))}
          </div>
          {form.images.length < 8 ? (
            <button type="button" className="adm-btn sec small" onClick={addImage}>+ Agregar otra foto</button>
          ) : null}
        </div>
      </div>

      {error ? <p className="adm-error" role="alert">{error}</p> : null}

      <div className="adm-actions">
        <button type="submit" className="adm-btn" disabled={busy}>{busy ? 'Guardando…' : submitLabel}</button>
        {onCancel ? <button type="button" className="adm-btn sec" onClick={onCancel}>Cancelar</button> : null}
      </div>
    </form>
  );
}
