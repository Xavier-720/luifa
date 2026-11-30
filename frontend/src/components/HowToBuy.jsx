import { useCatalog } from '../context/CatalogContext';

/** Sección "Cómo comprar": pasos, guía de talles y preguntas frecuentes. */
export default function HowToBuy() {
  const { content } = useCatalog();
  const howTo = content.howTo;

  if (!howTo?.enabled) return null;

  const table = howTo.sizeTable;

  return (
    <section className="como" id="como" aria-labelledby="como-titulo">
      <div className="wrap">
        <h2 id="como-titulo">{howTo.title}</h2>

        {howTo.steps?.length ? (
          <ol className="pasos">
            {howTo.steps.map((step, index) => (
              <li key={index}>
                <b>{step.title}</b>
                <span>{step.text}</span>
              </li>
            ))}
          </ol>
        ) : null}

        <div className="preguntas">
          <details id="talles-info">
            <summary>{howTo.sizeFaqTitle}</summary>
            {table?.headers?.length && table?.rows?.length ? (
              <div className="tabla-wrap">
                <table className="tabla-talles num">
                  <thead>
                    <tr>{table.headers.map((header) => <th key={header}>{header}</th>)}</tr>
                  </thead>
                  <tbody>
                    {table.rows.map((row, index) => (
                      <tr key={index}>
                        {row.map((cell, cellIndex) => <td key={cellIndex}>{cell}</td>)}
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            ) : null}
            <p>{howTo.sizeNote}</p>
          </details>

          {howTo.faqs?.map((faq, index) => (
            <details key={index}>
              <summary>{faq.question}</summary>
              <p>{faq.answer}</p>
            </details>
          ))}
        </div>
      </div>
    </section>
  );
}
