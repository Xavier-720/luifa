import { useCart } from '../context/CartContext';
import { useCatalog } from '../context/CatalogContext';
import { useUI } from '../context/UIContext';
import Icon from './Icons';

/** Encabezado: logo, buscador, Instagram, tema claro/oscuro y botón "Mi pedido". */
export default function Header() {
  const { content } = useCatalog();
  const { units } = useCart();
  const { query, setQuery, theme, toggleTheme, openCart } = useUI();

  const brand = content.brand;
  const header = content.header;
  const instagram = String(content.contact?.instagram || '').replace(/^@/, '');

  return (
    <header className="top">
      <div className="wrap">
        <a
          className="marca"
          href="#top"
          aria-label={`${brand.name}, inicio`}
          onClick={(event) => {
            event.preventDefault();
            window.scrollTo({ top: 0, behavior: 'smooth' });
          }}
        >
          <img className="marca-logo" src={brand.logo} alt={brand.name} width="360" height="267" />
        </a>

        <label className="buscar">
          <Icon name="search" />
          <input
            id="buscar"
            type="search"
            placeholder={header.searchPlaceholder}
            autoComplete="off"
            aria-label="Buscar camisetas"
            value={query}
            onChange={(event) => setQuery(event.target.value)}
          />
        </label>

        {instagram ? (
          <a
            className="icono ocultar-cel"
            href={`https://instagram.com/${instagram}`}
            target="_blank"
            rel="noopener noreferrer"
            aria-label="Instagram"
          >
            <Icon name="instagram" />
          </a>
        ) : null}

        <button className="icono" type="button" onClick={toggleTheme}
                aria-label={theme === 'dark' ? 'Cambiar a tema claro' : 'Cambiar a tema oscuro'}>
          <Icon name={theme === 'dark' ? 'sun' : 'moon'} />
        </button>

        <button className="btn-pedido" type="button" onClick={openCart} aria-label="Ver mi pedido">
          <Icon name="bag" />
          <span className="txt">{header.cartLabel}</span>
          <span className="cuenta num">{units}</span>
        </button>
      </div>
    </header>
  );
}
