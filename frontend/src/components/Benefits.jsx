import { useCatalog } from '../context/CatalogContext';
import Icon from './Icons';

/** Cuatro beneficios debajo de la portada. Se editan en Contenido > Beneficios. */
export default function Benefits() {
  const { content } = useCatalog();
  const benefits = content.benefits;

  if (!benefits?.enabled || !benefits.items?.length) return null;

  return (
    <section className="beneficios" aria-label="Por qué comprar en Luifa">
      <div className="wrap">
        <ul>
          {benefits.items.map((item, index) => (
            <li key={index}>
              <span className="bi"><Icon name={item.icon} /></span>
              <span>
                <b>{item.title}</b>
                <small>{item.text}</small>
              </span>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
