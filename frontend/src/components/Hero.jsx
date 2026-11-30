import { useCatalog } from '../context/CatalogContext';
import Icon from './Icons';
import { isAvailable } from '../utils';

/** Portada: foto de fondo, título, botones y contadores calculados con el catálogo real. */
export default function Hero() {
  const { content, products, mysteryBoxes, patchFilters } = useCatalog();
  const hero = content.hero;

  if (!hero?.enabled) return null;

  const available = products.filter(isAvailable);
  const offers = available.filter((p) => p.discount > 0).length;
  const showMystery = hero.showMystery && content.mystery?.enabled && mysteryBoxes.length > 0;

  const goToCatalog = (patch) => {
    patchFilters(patch);
    document.getElementById('catalogo')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  return (
    <section className="banda" aria-labelledby="titulo">
      <div
        className="banda-foto"
        role="img"
        aria-label={hero.imageAlt}
        style={hero.image ? { backgroundImage: `url("${hero.image}")` } : undefined}
      />
      <div className="wrap">
        <div className="banda-txt">
          <span className="banda-lugar">{hero.kicker}</span>
          <h1 id="titulo">
            {hero.title}
            {hero.titleAccent ? <span>{hero.titleAccent}</span> : null}
          </h1>
          <p>{hero.text}</p>

          <div className="banda-acciones">
            <a className="btn btn-oro" href="#catalogo">{hero.primaryLabel}</a>

            {hero.showOffers && offers > 0 ? (
              <a
                className="btn btn-claro"
                href="#catalogo"
                onClick={(event) => { event.preventDefault(); goToCatalog({ offers: true, type: '' }); }}
              >
                {hero.offersLabel}
              </a>
            ) : null}

            {showMystery ? (
              <a
                className="btn btn-claro"
                href="#mystery-sec"
                onClick={(event) => {
                  event.preventDefault();
                  document.getElementById('mystery-sec')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
                }}
              >
                <Icon name="gift" size={18} />
                {hero.mysteryLabel}
              </a>
            ) : null}
          </div>

          {hero.showStats && products.length > 0 ? (
            <div className="banda-datos">
              <span><b className="num">{available.length}</b>modelos en stock</span>
              {offers > 0 ? <span><b className="num">{offers}</b>con descuento</span> : null}
              <span><b>S–4XL</b>talles</span>
            </div>
          ) : null}
        </div>
      </div>
    </section>
  );
}
