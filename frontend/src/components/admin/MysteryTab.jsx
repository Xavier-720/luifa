import { useEffect, useState } from 'react';
import { adminApi, shopApi } from '../../api/endpoints';
import { useUI } from '../../context/UIContext';
import { money, plural } from '../../utils';

const BLANK = { name: '', price: '', qty: '1', badge: '', featured: false };

/** Pestaña "Mystery Box": crear, editar, destacar y ordenar los packs. */
export default function MysteryTab({ onChanged }) {
  const { showToast } = useUI();
  const [boxes, setBoxes] = useState([]);
  const [form, setForm] = useState(BLANK);
  const [editingId, setEditingId] = useState(null);
  const [busy, setBusy] = useState(false);
  const [loading, setLoading] = useState(true);

  const load = () => {
    setLoading(true);
    shopApi.mysteryBoxes()
      .then(setBoxes)
      .catch((error) => showToast(error.message))
      .finally(() => setLoading(false));
  };

  useEffect(load, []); // eslint-disable-line react-hooks/exhaustive-deps

  const set = (key) => (event) => setForm((current) => ({ ...current, [key]: event.target.value }));

  const reset = () => {
    setForm(BLANK);
    setEditingId(null);
  };

  const startEdit = (box) => {
    setEditingId(box.id);
    setForm({
      name: box.name,
      price: String(box.price),
      qty: String(box.qty),
      badge: box.badge || '',
      featured: !!box.featured,
    });
  };

  const submit = async (event) => {
    event.preventDefault();
    const price = Number(form.price);
    const qty = Number(form.qty);
    if (!form.name.trim()) return showToast('El nombre es obligatorio');
    if (!price || price <= 0) return showToast('El precio tiene que ser mayor a 0');
    if (!qty || qty < 1) return showToast('La cantidad mínima es 1');

    const body = {
      name: form.name.trim(),
      price,
      qty,
      badge: form.badge.trim(),
      featured: !!form.featured,
    };

    setBusy(true);
    try {
      if (editingId) await adminApi.updateMysteryBox(editingId, body);
      else await adminApi.createMysteryBox(body);
      showToast(editingId ? 'Mystery Box actualizada ✓' : 'Mystery Box creada ✓');
      reset();
      load();
      onChanged?.();
    } catch (error) {
      showToast(error.message);
    } finally {
      setBusy(false);
    }
  };

  const remove = async (box) => {
    if (!window.confirm(`¿Eliminar "${box.name}"?`)) return;
    try {
      await adminApi.deleteMysteryBox(box.id);
      showToast('Mystery Box eliminada');
      load();
      onChanged?.();
    } catch (error) {
      showToast(error.message);
    }
  };

  const move = async (from, to) => {
    if (from === to || to < 0 || to >= boxes.length) return;
    const next = [...boxes];
    const [moved] = next.splice(from, 1);
    next.splice(to, 0, moved);
    setBoxes(next);
    try {
      await adminApi.reorderMysteryBoxes(next.map((box) => box.id));
      onChanged?.();
    } catch (error) {
      showToast(error.message);
    }
  };

  return (
    <>
      <h2 className="adm-section-title">Mystery Box</h2>
      <p className="adm-hint">
        Cada pack es una cantidad de camisetas a precio fijo. Solo puede haber una destacada (la que se muestra
        como “Más elegido”). Los textos de la sección se editan en Contenido → Mystery.
      </p>

      <div className="adm-card soft" style={{ marginBottom: 18 }}>
        <div className="adm-card-head">
          <h3>{editingId ? 'Editar pack' : 'Nuevo pack'}</h3>
          {editingId ? <button type="button" className="adm-btn ghost small" onClick={reset}>Cancelar edición</button> : null}
        </div>
        <form onSubmit={submit} className="adm-grid three">
          <label className="adm-field">
            <span>Nombre *</span>
            <input className="adm-input" value={form.name} onChange={set('name')} placeholder="Mystery x3" maxLength={100} />
          </label>
          <label className="adm-field">
            <span>Precio ($) *</span>
            <input className="adm-input" type="number" min="1" value={form.price} onChange={set('price')} placeholder="150000" />
          </label>
          <label className="adm-field">
            <span>Cantidad de camisetas *</span>
            <input className="adm-input" type="number" min="1" max="100" value={form.qty} onChange={set('qty')} />
          </label>
          <label className="adm-field">
            <span>Etiqueta corta</span>
            <input className="adm-input" value={form.badge} onChange={set('badge')} placeholder="MEJOR PRECIO" maxLength={40} />
          </label>
          <label className="adm-check" style={{ alignSelf: 'end', paddingBottom: 10 }}>
            <input type="checkbox" checked={form.featured} onChange={(event) => setForm((current) => ({ ...current, featured: event.target.checked }))} />
            Destacada (“Más elegido”)
          </label>
          <div style={{ display: 'flex', alignItems: 'end' }}>
            <button type="submit" className="adm-btn" disabled={busy}>
              {busy ? 'Guardando…' : editingId ? 'Guardar cambios' : 'Crear pack'}
            </button>
          </div>
        </form>
      </div>

      {loading ? <div className="adm-empty">Cargando packs…</div> : null}
      {!loading && boxes.length === 0 ? <div className="adm-empty">Todavía no hay Mystery Boxes.</div> : null}

      <div className="adm-product-list">
        {boxes.map((box, index) => (
          <div className="adm-product" key={box.id} style={{ gridTemplateColumns: '26px minmax(0, 1fr) auto auto' }}>
            <span className="adm-drag" aria-hidden="true">{index + 1}</span>
            <div>
              <div className="adm-prod-name">
                {box.name}
                {box.featured ? <span className="adm-pill gold" style={{ marginLeft: 8 }}>Más elegido</span> : null}
              </div>
              <div className="adm-prod-meta">
                {plural(box.qty, 'camiseta')} · {money(box.price / box.qty)} por camiseta
                {box.badge ? ` · ${box.badge}` : ''}
              </div>
            </div>
            <div className="adm-prod-price">{money(box.price)}</div>
            <div className="adm-prod-actions">
              <button type="button" className="adm-icon-btn" title="Subir" disabled={index === 0}
                      onClick={() => move(index, index - 1)}>↑</button>
              <button type="button" className="adm-icon-btn" title="Bajar" disabled={index === boxes.length - 1}
                      onClick={() => move(index, index + 1)}>↓</button>
              <button type="button" className="adm-icon-btn" title="Editar" onClick={() => startEdit(box)}>✏</button>
              <button type="button" className="adm-icon-btn danger" title="Eliminar" onClick={() => remove(box)}>🗑</button>
            </div>
          </div>
        ))}
      </div>
    </>
  );
}
