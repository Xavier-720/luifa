import { useEffect, useMemo, useRef, useState } from 'react';
import { useCatalog } from '../context/CatalogContext';
import { useUI } from '../context/UIContext';
import { ALL_SIZES } from '../config';
import { isAvailable, plural, titleCase, waLink } from '../utils';
import { applyFilters, matchesSuggestion, suggestionCounts } from '../content/catalogHelpers';
import { coloresDe } from './ProductImage';
import Icon from './Icons';
import ProductCard from './ProductCard';
import ProductImage from './ProductImage';

/** Icono pequeño de los accesos rápidos (escudo, reloj, estrella o globo). */
function SuggestionIcon({ suggestion }) {
  if (suggestion.selections) {
    return <span className="escudo" style={{ background: 'linear-gradient(180deg,#75AADB 0 33%,#fff 33% 66%,#75AADB 66%)' }} />;
  }
  if (suggestion.words && suggestion.words.length === 1) {
    const colors = coloresDe({ shirt: suggestion.words[0], name: suggestion.label });
    return (
      <span className="escudo" style={{ background: colors[0], color: colors[1] }}>
        <Icon name="shirt" />
      </span>
    );
  }
  if (suggestion.id === 'retro' || (suggestion.words || []).includes('RETRO')) {
    return <span className="escudo" style={{ background: '#F3E3C3', color: '#7A4E12' }}><Icon name="clock" /></span>;
  }
  if (suggestion.exclude) {
    return <span className="escudo" style={{ background: 'var(--gold)', color: '#1B1429' }}><Icon name="star" /></span>;
  }
  return <span className="escudo" style={{ background: 'var(--surface-2)', color: 'var(--purple-ink)' }}><Icon name="globe" /></span>;
}

/** Clave estable para ordenar las muestras de las categorías sin que cambien en cada dibujo. */
const stableOrder = (product) =>
  (product.images.length ? 0 : 1) + (product.code.split('').reduce((sum, c) => sum + c.charCodeAt(0), 0) % 100) / 100;

export default function Catalog() {
  const {
    products, content, loading, error,
    filters, patchFilters, clearFilters,
    favorites, viewed, productByCode, clearViewed,
  } = useCatalog();
  const { query, setQuery, openProduct } = useUI();

  const catalog = content.catalog;
  const chipsRef = useRef(null);
  const [chipsCut, setChipsCut] = useState(false);

  const suggestion = content.suggestions.find((s) => s.id === filters.suggestion) || null;
  const filtered = useMemo(
    () => applyFilters(products, { query, filters, favorites, suggestion }),
    [products, query, filters, favorites, suggestion],
  );

  const available = filtered.filter(isAvailable);
  const soldOut = filtered.length - available.length;
  const hasFilter = !!(filters.type || filters.size || filters.offers || filters.suggestion
    || filters.favoritesOnly || String(query).trim());

  const availableProducts = products.filter(isAvailable);
  const offersCount = availableProducts.filter((p) => p.discount > 0).length;

  // Conteo por tipo para los botones "Todas / Fútbol / Básquet".
  const typeCounts = availableProducts.reduce((acc, p) => {
    acc[p.type] = (acc[p.type] || 0) + 1;
    return acc;
  }, {});
  const types = Object.keys(typeCounts).sort(
    (a, b) => (a === 'FUTBOL' ? 0 : 1) - (b === 'FUTBOL' ? 0 : 1) || a.localeCompare(b),
  );

  // Talles que existen hoy (el selector solo muestra los que tienen stock).
  const sizeCounts = ALL_SIZES
    .map((size) => ({ size, count: availableProducts.filter((p) => p.sizes.includes(size)).length }))
    .filter((entry) => entry.count > 0 || entry.size === filters.size);

  const suggestions = suggestionCounts(products, content.suggestions);

  // Tarjetas grandes de categoría con dos camisetas de muestra.
  const categoryTiles = useMemo(() => {
    if (!content.categories?.enabled) return [];
    const defs = content.categories.items || [];
    const tiles = defs.map((def) => {
      let list = [];
      if (def.id.startsWith('t:')) {
        list = availableProducts.filter((p) => p.type === def.id.slice(2));
      } else if (def.id.startsWith('s:')) {
        const sug = content.suggestions.find((s) => s.id === def.id.slice(2));
        list = sug ? availableProducts.filter((p) => matchesSuggestion(p, sug)) : [];
      }
      return { def, list };
    }).filter((tile) => tile.list.length > 0);

    const used = new Set();
    return tiles.map((tile) => {
      let candidates = tile.list.filter((p) => !used.has(p.code));
      if (candidates.length < 2) candidates = tile.list.slice();
      const sample = [...candidates]
        .sort((a, b) => stableOrder(a) - stableOrder(b))
        .filter((product, index, all) => all.findIndex((p) => p.shirt === product.shirt) === index)
        .slice(0, 2);
      sample.forEach((p) => used.add(p.code));
      return { ...tile, sample: sample.length ? sample : tile.list.slice(0, 2) };
    });
  }, [content.categories, content.suggestions, availableProducts]);

  const recentlyViewed = viewed.map(productByCode).filter(Boolean);

  // Efecto de "hay más chips para el costado" (difumina el borde derecho).
  useEffect(() => {
    const check = () => {
      const el = chipsRef.current;
      if (!el) return;
      setChipsCut(el.scrollWidth > el.clientWidth + 4
        && el.scrollLeft + el.clientWidth < el.scrollWidth - 4);
    };
    check();
    window.addEventListener('resize', check);
    return () => window.removeEventListener('resize', check);
  }, [products, filters, favorites, query]);

  const clearAll = () => {
    clearFilters();
    setQuery('');
  };

  const pickCategory = (id) => {
    setQuery('');
    if (id.startsWith('t:')) {
      patchFilters({ type: id.slice(2), suggestion: '', offers: false, favoritesOnly: false });
    } else {
      patchFilters({ suggestion: id.slice(2), type: '', offers: false, favoritesOnly: false });
    }
    document.getElementById('catalogo')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  const pickSuggestion = (id) => {
    const same = filters.suggestion === id;
    patchFilters({ suggestion: same ? '' : id, type: '' });
  };

  const whatsappEmpty = waLink(
    content.contact.whatsapp,
    `Hola! Estoy buscando ${query || 'una camiseta'}${filters.size ? ` en talle ${filters.size}` : ''}. ¿Tienen o les llega?`,
  );

  return (
    <>
      <nav className="filtros" aria-label="Filtros">
        <div className="wrap">
          <div
            className={`filtros-scroll${chipsCut ? ' corta' : ''}`}
            id="chips"
            role="group"
            aria-label="Filtrar camisetas"
            ref={chipsRef}
            onScroll={() => {
              const el = chipsRef.current;
              if (el) setChipsCut(el.scrollWidth > el.clientWidth + 4 && el.scrollLeft + el.clientWidth < el.scrollWidth - 4);
            }}
          >
            <div className="f-grupo">
              <span className="f-lbl">{catalog.categoryLabel}</span>
              <div className="seg" role="group" aria-label="Categoría">
                <button type="button" aria-pressed={!filters.type} onClick={() => patchFilters({ type: '' })}>
                  {catalog.allLabel} <small>{availableProducts.length}</small>
                </button>
                {types.map((type) => (
                  <button
                    key={type}
                    type="button"
                    aria-pressed={filters.type === type}
                    onClick={() => patchFilters({ type, suggestion: '' })}
                  >
                    {titleCase(type)} <small>{typeCounts[type]}</small>
                  </button>
                ))}
              </div>
            </div>

            {favorites.length > 0 ? (
              <button
                className="toggle-fav"
                type="button"
                aria-pressed={filters.favoritesOnly}
                onClick={() => patchFilters({ favoritesOnly: !filters.favoritesOnly })}
              >
                <Icon name="heart" />
                {catalog.favoritesLabel} <small>{favorites.length}</small>
              </button>
            ) : null}

            {offersCount > 0 ? (
              <button
                className="toggle-of"
                type="button"
                aria-pressed={filters.offers}
                onClick={() => patchFilters({ offers: !filters.offers })}
              >
                <span className="sw" aria-hidden="true" />
                {catalog.offersLabel} <small>{offersCount}</small>
              </button>
            ) : null}

            {hasFilter ? (
              <button className="f-limpiar" type="button" onClick={clearAll}>
                <Icon name="close" />
                {catalog.clearLabel}
              </button>
            ) : null}
          </div>

          <div className="f-movil">
            <span className="f-cuenta num">
              {plural(available.length, 'camiseta')}{hasFilter ? ' (filtradas)' : ''}
            </span>
            <select
              className={`orden talle-sel${filters.size ? ' activo' : ''}`}
              value={filters.size}
              onChange={(event) => patchFilters({ size: event.target.value })}
              aria-label="Filtrar por talle"
            >
              <option value="">{catalog.allSizesLabel}</option>
              {sizeCounts.map(({ size, count }) => (
                <option key={size} value={size}>{catalog.sizeOptionLabel} {size} · {count}</option>
              ))}
            </select>
            <select
              className="orden"
              value={filters.sort}
              onChange={(event) => patchFilters({ sort: event.target.value })}
              aria-label={catalog.sortLabel}
            >
              {catalog.sortOptions.map((option) => (
                <option key={option.value} value={option.value}>{option.label}</option>
              ))}
            </select>
          </div>
        </div>
      </nav>

      <main className="wrap" id="catalogo">
        {categoryTiles.length >= 2 ? (
          <section className="cats" id="cats" aria-labelledby="cats-titulo">
            <h2 id="cats-titulo" className="solo-lector">{catalog.categoriesTitle}</h2>
            <div className="cats-grid">
              {categoryTiles.map((tile, index) => (
                <button
                  key={tile.def.id}
                  type="button"
                  className={`cat cat-${index % 4}`}
                  onClick={() => pickCategory(tile.def.id)}
                >
                  <span className="cat-txt">
                    <b>{tile.def.label}</b>
                    <small>{tile.def.sub}</small>
                    <span className="cat-n num">
                      {plural(tile.list.length, 'modelo')} <Icon name="arrow" />
                    </span>
                  </span>
                  <span className="cat-fotos" aria-hidden="true">
                    {tile.sample.map((product) => (
                      <span key={product.code}><ProductImage product={product} size={300} /></span>
                    ))}
                  </span>
                </button>
              ))}
            </div>
          </section>
        ) : null}

        <div className="cat-cab">
          <h2>{catalog.title}</h2>
          <p>{catalog.subtitle}</p>
        </div>

        {suggestions.length > 0 ? (
          <div className="explora" role="group" aria-label="Accesos rápidos">
            <span className="explora-lbl">{catalog.suggestionsLabel}</span>
            {suggestions.map(({ suggestion: item, count }) => (
              <button
                key={item.id}
                className="sug"
                type="button"
                aria-pressed={filters.suggestion === item.id}
                onClick={() => pickSuggestion(item.id)}
              >
                <SuggestionIcon suggestion={item} />
                {item.label} <small>{count}</small>
              </button>
            ))}
          </div>
        ) : null}

        <div className="resumen" aria-live="polite">
          <span>
            <strong className="num">{available.length}</strong>{' '}
            {plural(available.length, 'camiseta')}
            {soldOut > 0 ? ` en stock · ${plural(soldOut, 'agotada')}` : ''}
            {filters.size ? ` con talle ${filters.size}` : ''}
            {String(query).trim() ? ` para “${query.trim()}”` : ''}
          </span>
          {hasFilter ? (
            <button className="limpiar" type="button" onClick={clearAll}>{catalog.summaryAll}</button>
          ) : (
            <span>{catalog.summaryHint}</span>
          )}
        </div>

        <div className="grilla">
          {loading && products.length === 0 ? (
            Array.from({ length: 8 }, (_, index) => (
              <div className="card esqueleto" aria-hidden="true" key={index}>
                <div className="card-foto" />
                <div className="card-info">
                  <div className="linea" style={{ width: '40%' }} />
                  <div className="linea" style={{ width: '85%' }} />
                  <div className="linea" style={{ width: '55%' }} />
                </div>
              </div>
            ))
          ) : error && products.length === 0 ? (
            <div className="vacio">
              <h2>{catalog.errorTitle}</h2>
              <p>{catalog.errorText}</p>
              <a className="btn btn-wa" href={waLink(content.contact.whatsapp, content.contact.whatsappMessage)}
                 target="_blank" rel="noopener noreferrer">
                {catalog.errorWhatsapp}
              </a>
            </div>
          ) : filtered.length === 0 ? (
            <div className="vacio">
              <h2>{catalog.emptyTitle}</h2>
              <p>{catalog.emptyText}</p>
              {availableProducts.length > 0 ? (
                <div className="sugerencias">
                  {availableProducts.slice(0, 4).map((product) => (
                    <button className="chip" type="button" key={product.code}
                            onClick={() => openProduct(product.code)}>
                      {titleCase(product.shirt || product.name)}
                    </button>
                  ))}
                </div>
              ) : null}
              <a className="btn btn-wa" href={whatsappEmpty} target="_blank" rel="noopener noreferrer">
                {catalog.emptyWhatsapp}
              </a>
            </div>
          ) : (
            filtered.map((product, index) => (
              <div key={product.code} style={{ '--i': Math.min(index, 12) }}>
                <ProductCard product={product} />
              </div>
            ))
          )}
        </div>

        {recentlyViewed.length >= 2 ? (
          <section className="vistos" aria-labelledby="vistos-titulo">
            <div className="vistos-cab">
              <h2 id="vistos-titulo">{catalog.recentlyViewedTitle}</h2>
              <button type="button" className="limpiar" onClick={clearViewed}>{catalog.clearLabel}</button>
            </div>
            <div className="vistos-lista">
              {recentlyViewed.map((product) => (
                <button type="button" className="visto" key={product.code} onClick={() => openProduct(product.code)}>
                  <span className="visto-foto"><ProductImage product={product} size={300} /></span>
                  <span className="visto-nombre">{titleCase(product.name)}</span>
                  <b className="num">{`$ ${product.price.toLocaleString('es-AR')}`}</b>
                </button>
              ))}
            </div>
          </section>
        ) : null}
      </main>
    </>
  );
}
