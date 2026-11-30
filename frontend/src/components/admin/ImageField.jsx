import { useEffect, useRef, useState } from 'react';
import { adminApi } from '../../api/endpoints';
import { useUI } from '../../context/UIContext';

/**
 * Campo de imagen: se puede pegar una URL o subir un archivo.
 * El archivo viaja al backend, que lo sube a Supabase Storage y devuelve la URL pública.
 */
export default function ImageField({ title, value, onChange, hint }) {
  const { showToast } = useUI();
  const fileRef = useRef(null);
  const [uploading, setUploading] = useState(false);
  const [broken, setBroken] = useState(false);

  useEffect(() => { setBroken(false); }, [value]);

  const upload = async (event) => {
    const file = event.target.files?.[0];
    event.target.value = '';
    if (!file) return;
    setUploading(true);
    try {
      const { url } = await adminApi.uploadImage(file);
      onChange(url);
      showToast('Imagen subida ✓');
    } catch (error) {
      showToast(error.message);
    } finally {
      setUploading(false);
    }
  };

  return (
    <div className="adm-image-field">
      <span className="adm-label">{title}</span>
      <div className="adm-image-preview">
        {value && !broken
          ? <img src={value} alt="" onError={() => setBroken(true)} />
          : <span>{value && broken ? 'No se pudo cargar la imagen' : 'Sin imagen'}</span>}
      </div>
      <input
        className="adm-input"
        type="url"
        placeholder="https://… o /img/foto.webp"
        value={value || ''}
        onChange={(event) => onChange(event.target.value.trim())}
      />
      <div style={{ display: 'flex', gap: 6 }}>
        <input ref={fileRef} type="file" accept="image/jpeg,image/png,image/webp,image/gif" hidden onChange={upload} />
        <button type="button" className="adm-btn sec small" onClick={() => fileRef.current?.click()} disabled={uploading}>
          {uploading ? '⏳ Subiendo…' : '📁 Subir archivo'}
        </button>
        {value ? (
          <button type="button" className="adm-btn ghost small" onClick={() => onChange('')}>Quitar</button>
        ) : null}
      </div>
      {hint ? <small style={{ color: 'var(--ink-3)', fontSize: 11.5 }}>{hint}</small> : null}
    </div>
  );
}
