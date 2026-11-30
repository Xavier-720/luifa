import { useCart } from '../context/CartContext';
import { useCatalog } from '../context/CatalogContext';
import { useUI } from '../context/UIContext';
import { money, waLink } from '../utils';
import Icon from './Icons';

/** Botón flotante de WhatsApp y barra de pedido para celular. */
export default function FloatingActions() {
  const { content } = useCatalog();
  const { units, total } = useCart();
  const { openCart } = useUI();

  return (
    <>
      <div className={`barra-pedido${units > 0 ? ' visible' : ''}`}>
        <button className="btn btn-pri" type="button" onClick={openCart}>
          <span>
            Ver pedido · {units} camiseta{units === 1 ? '' : 's'}
          </span>
          <span className="num">{money(total)}</span>
        </button>
      </div>

      <a
        className={`wa-flotante${units > 0 ? ' alto' : ''}`}
        href={waLink(content.contact.whatsapp, content.contact.whatsappMessage)}
        target="_blank"
        rel="noopener noreferrer"
        aria-label="Escribinos por WhatsApp"
      >
        <Icon name="whatsapp" />
      </a>
    </>
  );
}
