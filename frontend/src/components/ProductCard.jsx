import { useCart } from '../context/CartContext';
import { useCatalog } from '../context/CatalogContext';
import { useUI } from '../context/UIContext';
import { ALL_SIZES, LARGE_SIZES } from '../config';
import { money, titleCase, waLink, isAvailable } from '../utils';
import Icon from './Icons';
import ProductImage from './ProductImage';

/** Tarjeta del catálogo: foto, etiquetas, precio y botones de talle para sumar al pedido. */
export default function ProductCard({ product }) {
  const { content, favorites, toggleFavorite } = useCatalog();
  const { add, undoLast } = useCart();
  const { openProduct, showToast } = useUI();

  const labels = content.labels;
  const favorite = favorites.includes(product.code);
  const available = isAvailable(product);

  const sizes = ALL_SIZES.filter(
    (size) => !LARGE_SIZES.includes(size) || product.sizes.includes(size),
  );

  const addSize = (size) => {
    if (!add(product.code, size, 1)) return;
    showToast(`${labels.toastAdded} ${titleCase(product.shirt || product.name)} talle ${size}`, {
      label: labels.toastUndo,
      onClick: undoLast,
    });
  };

  const notifyLink = waLink(
    content.contact.whatsapp,
    `Hola! Vi que la camiseta ${titleCase(product.name)} (cód. ${product.code}) está agotada. ¿Les vuelve a entrar?`,
  );

  return (
    <article className={`card${product.soldOut ? ' agotada' : ''}`}>
      <button
        className="fav"
        type="button"
        aria-pressed={favorite}
        aria-label={favorite ? 'Quitar de favoritos' : 'Guardar en favoritos'}
        onClick={() => toggleFavorite(product.code)}
      >
        <Icon name="heart" />
      </button>

      <button
        className="card-abrir"
        type="button"
        onClick={() => openProduct(product.code)}
        aria-label={`${titleCase(product.name)}, ${money(product.price)}`}
      >
        <div className="card-foto">
          <div className="etiquetas">
            {product.soldOut ? (
              <span className="etq etq-ago">{labels.cardSoldOut}</span>
            ) : (
              <>
                {product.discount > 0 ? (
                  <span className="etq etq-off num">−{product.discount}%</span>
                ) : null}
                {product.lastUnits.length > 0 ? (
                  <span className="etq etq-ult">{labels.cardLastUnits}</span>
                ) : null}
              </>
            )}
          </div>
          <ProductImage product={product} size={600} second />
        </div>

        <div className="card-info">
          <span className="card-tipo">
            {titleCase(product.type)}
            {product.version ? ` · ${titleCase(product.version)}` : ''}
          </span>
          <span className="card-nombre">{titleCase(product.name)}</span>
          <span className="precio">
            <b className="num">{money(product.price)}</b>
            {product.listPrice ? <s className="num">{money(product.listPrice)}</s> : null}
          </span>
        </div>
      </button>

      <div className="card-talles">
        {!available ? (
          <a
            className="btn btn-sec btn-chico"
            style={{ width: '100%' }}
            href={notifyLink}
            target="_blank"
            rel="noopener noreferrer"
          >
            {labels.cardNotify}
          </a>
        ) : (
          sizes.map((size) => {
            const has = product.sizes.includes(size);
            return (
              <button
                key={size}
                type="button"
                disabled={!has}
                onClick={() => addSize(size)}
                aria-label={has ? `Agregar ${titleCase(product.name)} talle ${size}` : `Talle ${size} sin stock`}
              >
                {size}
              </button>
            );
          })
        )}
      </div>
    </article>
  );
}
