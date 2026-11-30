import { useCatalog } from '../context/CatalogContext';

/** Opiniones de clientes reales. Si no hay ninguna cargada, la sección no se muestra. */
export default function Opinions() {
  const { content } = useCatalog();
  const opinions = content.opinions;

  if (!opinions?.enabled) return null;
  const items = (opinions.items || []).filter((item) => item && item.text);
  if (!items.length) return null;

  return (
    <section className="opiniones" id="opiniones" aria-labelledby="op-titulo">
      <div className="wrap">
        <h2 id="op-titulo">{opinions.title}</h2>
        <div className="op-lista">
          {items.map((item, index) => (
            <figure className="op" key={index}>
              <span className="op-estrellas" aria-label="5 de 5 estrellas">★★★★★</span>
              <blockquote>{item.text}</blockquote>
              <figcaption>
                <b>{item.name || 'Cliente'}</b>
                {item.city ? ` · ${item.city}` : ''}
                {item.shirt ? <><br />Compró: {item.shirt}</> : null}
              </figcaption>
            </figure>
          ))}
        </div>
      </div>
    </section>
  );
}
