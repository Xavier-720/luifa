import { useCart } from '../context/CartContext';
import { useCatalog } from '../context/CatalogContext';
import { useUI } from '../context/UIContext';

/** Aviso flotante inferior (por ejemplo "Sumaste Milan talle M" con Deshacer). */
export default function Toast() {
  const { toast, hideToast, openCart } = useUI();
  const { units } = useCart();
  const { content } = useCatalog();

  return (
    <div
      className={`toast${toast ? ' ver' : ''}${units > 0 ? ' alto' : ''}`}
      role="status"
      aria-live="polite"
    >
      <span className="txt">{toast?.text || ''}</span>
      {toast?.action ? (
        <button
          className="t-desh"
          type="button"
          onClick={() => {
            toast.action.onClick?.();
            hideToast();
          }}
        >
          {toast.action.label}
        </button>
      ) : null}
      <button
        className="t-ver"
        type="button"
        onClick={() => {
          hideToast();
          openCart();
        }}
      >
        {content.labels.toastView}
      </button>
    </div>
  );
}
