import { useCatalog } from '../context/CatalogContext';
import Icon from './Icons';

// El contenido guarda "tarjeta", "banco" o "billete"; el componente Icon usa "card" para la tarjeta.
const ICON_BY_PAYMENT = { tarjeta: 'card', banco: 'banco', billete: 'billete' };

/** Lista de medios de pago (se usa en el pie y en el pedido). */
export default function Payments({ className = '' }) {
  const { content } = useCatalog();
  const methods = content.paymentMethods || [];
  if (!methods.length) return null;

  return (
    <div className={`pagos-lista ${className}`.trim()} aria-label="Medios de pago">
      {methods.map((method, index) => (
        <span className="pago" key={`${method.name}-${index}`}>
          <Icon name={ICON_BY_PAYMENT[method.icon] || 'card'} />
          {method.name}
        </span>
      ))}
    </div>
  );
}
