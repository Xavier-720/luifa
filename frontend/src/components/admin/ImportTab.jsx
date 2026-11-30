import { useMemo, useRef, useState } from 'react';
import { adminApi } from '../../api/endpoints';
import { useCatalog } from '../../context/CatalogContext';
import { useUI } from '../../context/UIContext';
import { CSV_TEMPLATE, bulkTextToProducts, csvToProducts, downloadFile, productsToCsv } from '../../utils';

/** Pestaña "Importar": carga masiva por CSV o por lista rápida, y exportación del catálogo actual. */
export default function ImportTab({ onChanged }) {
  const { products } = useCatalog();
  const { showToast } = useUI();
  const fileRef = useRef(null);

  const [mode, setMode] = useState('csv');
  const [text, setText] = useState('');
  const [fileName, setFileName] = useState('');
  const [busy, setBusy] = useState(false);
  const [result, setResult] = useState(null);

  const parsed = useMemo(() => {
    if (!text.trim()) return [];
    try {
      return mode === 'csv' ? csvToProducts(text) : bulkTextToProducts(text);
    } catch {
      return [];
    }
  }, [text, mode]);

  const readFile = async (event) => {
    const file = event.target.files?.[0];
    event.target.value = '';
    if (!file) return;
    setFileName(file.name);
    setText(await file.text());
  };

  const importProducts = async () => {
    if (!parsed.length) return showToast('No se detectaron productos para importar');
    setBusy(true);
    setResult(null);
    try {
      const created = await adminApi.bulkImport(parsed);
      setResult(created.length);
      showToast(`${created.length} productos importados ✓`);
      setText('');
      setFileName('');
      onChanged?.();
    } catch (error) {
      showToast(error.message);
    } finally {
      setBusy(false);
    }
  };

  const exportCatalog = () => {
    if (!products.length) return showToast('No hay productos para exportar');
    downloadFile('catalogo-luifa.csv', productsToCsv(products), 'text/csv;charset=utf-8');
  };

  return (
    <>
      <h2 className="adm-section-title">Importar catálogo</h2>
      <p className="adm-hint">
        Podés pegar un CSV (como el de Excel) o una lista rápida, una línea por producto. Los productos se agregan
        al final del catálogo; después podés editar cada uno.
      </p>

      <div className="adm-actions" style={{ marginTop: 0, marginBottom: 14 }}>
        <button type="button" className="adm-btn sec" onClick={() => downloadFile('plantilla-luifa.csv', CSV_TEMPLATE, 'text/csv;charset=utf-8')}>
          ⬇ Descargar plantilla CSV
        </button>
        <button type="button" className="adm-btn sec" onClick={exportCatalog}>
          ⬆ Exportar catálogo actual
        </button>
      </div>

      <div className="adm-tabs">
        <button type="button" className={mode === 'csv' ? 'active' : ''} onClick={() => setMode('csv')}>CSV</button>
        <button type="button" className={mode === 'lineas' ? 'active' : ''} onClick={() => setMode('lineas')}>Lista rápida</button>
      </div>

      {mode === 'csv' ? (
        <div className="adm-card soft" style={{ marginBottom: 12 }}>
          <strong>Columnas del CSV</strong>
          <code style={{ fontSize: 12, color: 'var(--ink-2)' }}>
            codigo, nombre, tipo, prenda, dorsal, version, precio, precio_lista, talles, ultimas_unidades,
            agotado, destacado, descripcion, imagen, imagen2
          </code>
          <small style={{ color: 'var(--ink-3)' }}>
            Los talles se separan con punto y coma (S;M;L). Las columnas pueden venir en cualquier orden.
          </small>
        </div>
      ) : (
        <div className="adm-card soft" style={{ marginBottom: 12 }}>
          <strong>Formato de la lista rápida (una línea por producto)</strong>
          <code style={{ fontSize: 12, color: 'var(--ink-2)' }}>
            Nombre | Tipo | Precio | Precio lista | Talles | Prenda | Dorsal | Versión | Descripción
          </code>
          <small style={{ color: 'var(--ink-3)' }}>
            Ejemplo: Milan Ronaldo 99 Retro | FUTBOL | 52000 | 58000 | M;L;XL | MILAN | RONALDO 99 | RETRO | Temporada 2006/07
          </small>
        </div>
      )}

      <div className="adm-actions" style={{ marginTop: 0 }}>
        <input ref={fileRef} type="file" accept=".csv,.txt,text/csv,text/plain" hidden onChange={readFile} />
        <button type="button" className="adm-btn sec" onClick={() => fileRef.current?.click()}>📁 Elegir archivo</button>
        {fileName ? <span className="adm-count">Archivo: {fileName}</span> : null}
      </div>

      <label className="adm-field" style={{ marginTop: 12 }}>
        <span>Contenido</span>
        <textarea
          className="adm-textarea code"
          value={text}
          onChange={(event) => setText(event.target.value)}
          placeholder={mode === 'csv' ? 'Pegá el CSV acá…' : 'Pegá una línea por producto…'}
        />
      </label>

      <div className="adm-actions">
        <button type="button" className="adm-btn" onClick={importProducts} disabled={busy || parsed.length === 0}>
          {busy ? 'Importando…' : `Importar ${parsed.length || ''} producto${parsed.length === 1 ? '' : 's'}`}
        </button>
        {text ? <button type="button" className="adm-btn ghost" onClick={() => { setText(''); setFileName(''); }}>Limpiar</button> : null}
      </div>

      {result !== null ? <p className="adm-success">✓ Se importaron {result} productos.</p> : null}

      {parsed.length > 0 ? (
        <div className="adm-table-wrap" style={{ marginTop: 14 }}>
          <table className="adm-table">
            <thead><tr><th>Nombre</th><th>Tipo</th><th>Precio</th><th>Talles</th></tr></thead>
            <tbody>
              {parsed.slice(0, 12).map((product, index) => (
                <tr key={index}>
                  <td>{product.name}</td>
                  <td>{product.type}</td>
                  <td>{product.price}</td>
                  <td>{product.sizes.join(' / ') || '—'}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ) : null}
      {parsed.length > 12 ? <p className="adm-hint">Y {parsed.length - 12} productos más…</p> : null}
    </>
  );
}
