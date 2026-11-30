import { useCatalog } from '../context/CatalogContext';
import { useUI } from '../context/UIContext';
import { money, plural } from '../utils';
import Icon from './Icons';

/** Sección "Mystery Box": explica la propuesta y muestra los packs cargados desde el panel. */
export default function MysterySection() {
  const { content, mysteryBoxes } = useCatalog();
  const { openMystery } = useUI();
  const mystery = content.mystery;

  if (!mystery?.enabled || mysteryBoxes.length === 0) return null;

  // Precio unitario de referencia: el pack de 1 camiseta. Sirve para calcular el ahorro de los packs grandes.
  const baseBox = mysteryBoxes.find((box) => box.qty === 1) || mysteryBoxes[0];
  const baseUnit = baseBox ? baseBox.price / baseBox.qty : 0;

  return (
    <section className="mystery" id="mystery-sec" aria-labelledby="mystery-titulo">
      <div className="wrap mystery-grid">
        <div className="mystery-info">
          <span className="banda-lugar">{mystery.kicker}</span>
          <h2 id="mystery-titulo">
            {mystery.title}
            {mystery.titleAccent ? <span> {mystery.titleAccent}</span> : null}
          </h2>
          <p className="mystery-lead">{mystery.lead}</p>

          {mystery.steps?.length ? (
            <ol className="mystery-pasos">
              {mystery.steps.map((step, index) => (
                <li key={index}>
                  <b>{step.title}</b>
                  <span>{step.text}</span>
                </li>
              ))}
            </ol>
          ) : null}

          {mystery.guarantees?.length ? (
            <ul className="mystery-garantias">
              {mystery.guarantees.map((item, index) => (
                <li key={index}><Icon name="check" />{item}</li>
              ))}
            </ul>
          ) : null}
        </div>

        <div>
          <div className="planes">
            {mysteryBoxes.map((box) => {
              const unit = box.price / box.qty;
              const saving = baseUnit && box.qty > 1 ? baseUnit * box.qty - box.price : 0;
              return (
                <button
                  key={box.id}
                  className={`plan${box.featured ? ' destacado' : ''}`}
                  type="button"
                  onClick={() => openMystery(box.id)}
                  aria-label={`Elegir ${plural(box.qty, 'camiseta')} por ${money(box.price)}`}
                >
                  {box.featured ? <span className="plan-badge">{mystery.featuredBadge}</span> : null}
                  <span className="plan-cant">{plural(box.qty, 'camiseta')}</span>
                  <span className="plan-unit num">
                    {box.qty > 1 ? `${money(unit)} ${mystery.unitLabel}` : mystery.tryLabel}
                  </span>
                  {saving > 0 ? (
                    <span className="plan-ahorro num">{mystery.savingLabel} {money(saving)}</span>
                  ) : null}
                  <span className="plan-precio">
                    <b className="num">{money(box.price)}</b>
                    <span className="plan-cta">{mystery.chooseLabel}</span>
                  </span>
                </button>
              );
            })}
          </div>

          {mystery.condition ? (
            <p className="mystery-condicion">
              <Icon name="info" />
              <span>{mystery.condition}</span>
            </p>
          ) : null}
        </div>
      </div>
    </section>
  );
}
