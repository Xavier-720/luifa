import { useEffect, useRef, useState } from 'react';
import { adminApi } from '../../api/endpoints';
import { PRODUCT_TYPES } from '../../config';
import { useUI } from '../../context/UIContext';
import { money, titleCase } from '../../utils';
import ProductForm from './ProductForm';
import ProductImage from '../ProductImage';

/** Pestaña "Productos": buscar, editar, activar/desactivar, eliminar y reordenar. */
export default function ProductsTab({ onChanged }) {
  const { showToast } = useUI();
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [type, setType] = useState('');
  const [status, setStatus] = useState('');
  const [editingId, setEditingId] = useState(null);
  const [busy, setBusy] = useState(false);

  const dragId = useRef(null);
  const [draggingId, setDraggingId] = useState(null);
  const [overId, setOverId] = useState(null);

  useEffect(() => {
    let alive = true;
    adminApi.products()
      .then((list) => { if (alive) setProducts(list); })
      .catch((error) => showToast(error.message))
      .finally(() => { if (alive) setLoading(false); });
    return () => { alive = false; };
  }, [showToast]);

  const query = search.trim().toLowerCase();
  const list = products.filter((product) => {
    if (type && product.type !== type) return false;
    if (status === 'active' && product.active === false) return false;
    if (status === 'inactive' && product.active !== false) return false;
    if (!query) return true;
    return [product.name, product.code, product.shirt, product.numberName, product.version]
      .join(' ').toLowerCase().includes(query);
  });

  const replace = (saved) => setProducts((current) => current.map((item) => (item.id === saved.id ? saved : item)));

  const save = async (product, request) => {
    setBusy(true);
    try {
      const saved = await adminApi.updateProduct(product.id, request);
      replace(saved);
      setEditingId(null);
      showToast('Producto actualizado ✓');
      onChanged?.();
    } catch (error) {
      showToast(error.message);
    } finally {
      setBusy(false);
    }
  };

  const toggleActive = async (product) => {
    try {
      const saved = await adminApi.setProductActive(product.id, product.active === false);
      replace(saved);
      showToast(saved.active ? 'Producto visible ✓' : 'Producto oculto');
      onChanged?.();
    } catch (error) {
      showToast(error.message);
    }
  };

  const remove = async (product) => {
    if (!window.confirm(`¿Eliminar "${product.name}"? Dejará de verse en la tienda (los pedidos viejos no se tocan).`)) return;
    try {
      await adminApi.deleteProduct(product.id);
      setProducts((current) => current.map((item) => (
        item.id === product.id ? { ...item, active: false } : item
      )));
      showToast('Producto eliminado');
      onChanged?.();
    } catch (error) {
      showToast(error.message);
    }
  };

  const persistOrder = async (next) => {
    setProducts(next);
    try {
      await adminApi.reorderProducts(next.map((item) => item.id));
      onChanged?.();
    } catch (error) {
      showToast(error.message);
    }
  };

  const move = (from, to) => {
    if (from === to || from < 0 || to < 0 || to >= products.length) return;
    const next = [...products];
    const [moved] = next.splice(from, 1);
    next.splice(to, 0, moved);
    persistOrder(next);
  };

  const drop = (targetId) => {
    const from = dragId.current;
    dragId.current = null;
    setDraggingId(null);
    setOverId(null);
    if (from == null || from === targetId) return;
    const fromIndex = products.findIndex((item) => item.id === from);
    const toIndex = products.findIndex((item) => item.id === targetId);
    move(fromIndex, toIndex);
  };

  return (
    <>
      <h2 className="adm-section-title">Productos</h2>
      <p className="adm-hint">Arrastrá las filas (o usá las flechas) para cambiar el orden en que aparecen en la tienda.</p>

      <div className="adm-search">
        <input className="adm-input" type="search" placeholder="Buscar por nombre, código o equipo…"
               value={search} onChange={(event) => setSearch(event.target.value)} />
        <select className="adm-select" value={type} onChange={(event) => setType(event.target.value)}>
          <option value="">Todos los tipos</option>
          {PRODUCT_TYPES.map((option) => (
            <option key={option.value} value={option.value}>{option.label}</option>
          ))}
        </select>
        <select className="adm-select" value={status} onChange={(event) => setStatus(event.target.value)}>
          <option value="">Todos los estados</option>
          <option value="active">Visibles</option>
          <option value="inactive">Ocultos</option>
        </select>
        <span className="adm-count">{list.length} de {products.length}</span>
      </div>

      {loading ? <div className="adm-empty">Cargando productos…</div> : null}
      {!loading && list.length === 0 ? <div className="adm-empty">No hay productos para mostrar.</div> : null}

      <div className="adm-product-list">
        {list.map((product) => {
          const index = products.findIndex((item) => item.id === product.id);
          return (
            <div key={product.id}>
              <div
                className={`adm-product${product.active === false ? ' inactive' : ''}`
                  + (draggingId === product.id ? ' dragging' : '')
                  + (overId === product.id ? ' drag-over' : '')}
                draggable
                onDragStart={() => { dragId.current = product.id; setDraggingId(product.id); }}
                onDragEnd={() => { dragId.current = null; setDraggingId(null); setOverId(null); }}
                onDragOver={(event) => { event.preventDefault(); setOverId(product.id); }}
                onDrop={(event) => { event.preventDefault(); drop(product.id); }}
              >
                <span className="adm-drag" title="Arrastrar para reordenar">⠿</span>
                <div className="adm-thumb"><ProductImage product={product} size={200} /></div>
                <div>
                  <div className="adm-prod-name">
                    {titleCase(product.name)}
                    {product.featured ? <span className="adm-pill purple" style={{ marginLeft: 8 }}>Destacada</span> : null}
                    {product.soldOut ? <span className="adm-pill off" style={{ marginLeft: 8 }}>Agotada</span> : null}
                    {product.active === false ? <span className="adm-pill" style={{ marginLeft: 8 }}>Oculta</span> : null}
                  </div>
                  <div className="adm-prod-meta">
                    {product.code} · {titleCase(product.type)}
                    {product.version ? ` · ${titleCase(product.version)}` : ''}
                    {product.shirt ? ` · ${titleCase(product.shirt)}` : ''}
                    {` · ${product.sizes.join(' / ') || 'sin talles'}`}
                  </div>
                </div>
                <div className="adm-prod-price">
                  {money(product.price)}
                  {product.discount > 0 ? <span className="adm-pill gold" style={{ marginLeft: 6 }}>−{product.discount}%</span> : null}
                </div>
                <div className="adm-prod-actions">
                  <button type="button" className="adm-icon-btn" title="Subir" disabled={index <= 0}
                          onClick={() => move(index, index - 1)}>↑</button>
                  <button type="button" className="adm-icon-btn" title="Bajar" disabled={index >= products.length - 1}
                          onClick={() => move(index, index + 1)}>↓</button>
                  <button type="button" className="adm-icon-btn" title={editingId === product.id ? 'Cerrar edición' : 'Editar'}
                          onClick={() => setEditingId(editingId === product.id ? null : product.id)}>✏</button>
                  <button type="button" className="adm-icon-btn" title={product.active === false ? 'Mostrar' : 'Ocultar'}
                          onClick={() => toggleActive(product)}>{product.active === false ? '👁' : '🚫'}</button>
                  <button type="button" className="adm-icon-btn danger" title="Eliminar" onClick={() => remove(product)}>🗑</button>
                </div>
              </div>

              {editingId === product.id ? (
                <div className="adm-inline-form">
                  <ProductForm
                    product={product}
                    busy={busy}
                    submitLabel="Guardar cambios"
                    onSubmit={(request) => save(product, request)}
                    onCancel={() => setEditingId(null)}
                  />
                </div>
              ) : null}
            </div>
          );
        })}
      </div>
    </>
  );
}
