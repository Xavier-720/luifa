import { useState } from 'react';
import { adminApi } from '../../api/endpoints';
import { useUI } from '../../context/UIContext';
import ProductForm from './ProductForm';

/** Pestaña "Agregar": formulario vacío para crear una camiseta nueva. */
export default function AddTab({ onChanged, goTo }) {
  const { showToast } = useUI();
  const [busy, setBusy] = useState(false);
  const [version, setVersion] = useState(0);
  const [created, setCreated] = useState(null);

  const submit = async (request) => {
    setBusy(true);
    try {
      const product = await adminApi.createProduct(request);
      setCreated(product);
      setVersion((value) => value + 1);
      showToast(`Producto creado: ${product.name}`);
      onChanged?.();
    } catch (error) {
      showToast(error.message);
    } finally {
      setBusy(false);
    }
  };

  return (
    <>
      <h2 className="adm-section-title">Agregar camiseta</h2>
      <p className="adm-hint">
        Completá los datos. El descuento se calcula solo comparando el precio actual con el precio de lista.
        Si dejás el código vacío, el sistema lo genera.
      </p>

      {created ? (
        <div className="adm-card soft" style={{ marginBottom: 14 }}>
          <strong>✓ Se creó “{created.name}” (cód. {created.code}).</strong>
          <div className="adm-actions" style={{ marginTop: 0 }}>
            <button type="button" className="adm-btn small" onClick={() => goTo?.('productos')}>Ver productos</button>
            <button type="button" className="adm-btn sec small" onClick={() => setCreated(null)}>Cargar otra</button>
          </div>
        </div>
      ) : null}

      <ProductForm key={version} onSubmit={submit} busy={busy} submitLabel="Crear producto" />
    </>
  );
}
