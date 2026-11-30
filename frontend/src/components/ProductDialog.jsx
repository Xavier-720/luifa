import { useEffect, useMemo, useRef, useState } from 'react';
import { ALL_SIZES } from '../config';
import { useCart } from '../context/CartContext';
import { useCatalog } from '../context/CatalogContext';
import { useUI } from '../context/UIContext';
import { copyText, isAvailable, money, thumb, titleCase, waLink } from '../utils';
import Icon from './Icons';
import ProductImage from './ProductImage';

/**
 * Ficha completa de una camiseta (se abre al tocar una tarjeta o al entrar con un link #p-CODIGO).
 * Incluye galería, talle, cantidad, consulta por WhatsApp, link para compartir y sugerencias.
 */
export default function ProductDialog() {
  const { dialog, closeDialog, openProduct, showToast } = useUI();
  const { content, products, productByCode, filters, recordViewed } = useCatalog();
  const { add, undoLast } = useCart();

  const open = dialog?.type === 'product';
  const product = open ? productByCode(dialog.code) : null;

  const ref = useRef(null);
  const carouselRef = useRef(null);
  const missingTimer = useRef(null);

  const [size, setSize] = useState('');
  const [qty, setQty] = useState(1);
  const [imageIndex, setImageIndex] = useState(0);
  const [broken, setBroken] = useState({});
  const [missing, setMissing] = useState(false);

  const labels = content.labels;

  // Al abrir otra camiseta se reinician talle, cantidad y galería.
  useEffect(() => {
    if (!product) return;
    setQty(1);
    setImageIndex(0);
    setBroken({});
    setMissing(false);
    if (product.sizes.length === 1) setSize(product.sizes[0]);
    else if (filters.size && product.sizes.includes(filters.size)) setSize(filters.size);
    else setSize('');
    recordViewed(product.code);
    if (carouselRef.current) carouselRef.current.scrollLeft = 0;
  }, [product?.code]); // eslint-disable-line react-hooks/exhaustive-deps

  // Abre y cierra el <dialog> nativo (así el fondo queda bloqueado y se puede cerrar con Esc).
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    if (open && product && !el.open) el.showModal();
    else if ((!open || !product) && el.open) el.close();
  }, [open, product]);

  // Si el código del link ya no existe, se cierra la ficha.
  useEffect(() => {
    if (open && !product) closeDialog();
  }, [open, product, closeDialog]);

  // El link de la ficha es compartible: /#p-CODIGO.
  useEffect(() => {
    if (!open || !product) return;
    try { history.replaceState(null, '', `#p-${product.code}`); } catch { /* navegador viejo */ }
  }, [open, product?.code]); // eslint-disable-line react-hooks/exhaustive-deps

  const handleClose = () => {
    closeDialog();
    try { history.replaceState(null, '', window.location.pathname + window.location.search); } catch { /* navegador viejo */ }
  };

  const related = useMemo(() => {
    if (!product) return { sameType: 0, list: [] };
    const available = products.filter((p) => p.code !== product.code && isAvailable(p));
    const same = available.filter((p) => p.type === product.type);
    const others = available.filter((p) => p.type !== product.type);
    return { sameType: same.length, list: [...same, ...others].slice(0, 4) };
  }, [products, product]);

  if (!product) {
    return <dialog className="ficha" ref={ref} onClose={handleClose} aria-label="Ficha de producto" />;
  }

  const images = product.images || [];
  const image = images[imageIndex];
  const available = isAvailable(product);
  const lastUnit = size && product.lastUnits.includes(size);

  const note = lastUnit
    ? `${labels.productLastUnit} ${size}.`
    : product.lastUnits.length && !product.soldOut
      ? `${labels.productLastUnits} ${product.lastUnits.join(', ')}.`
      : '';

  const consultMessage = product.soldOut
    ? `Hola! Vi que la camiseta ${titleCase(product.name)} (cód. ${product.code}) está agotada. ¿Les vuelve a entrar?`
    : `Hola! Quería consultar por la camiseta ${titleCase(product.name)} (cód. ${product.code})`
      + `${size ? ` en talle ${size}` : ''}. Precio en la web: ${money(product.price)}.`;

  const goToImage = (index) => {
    const carousel = carouselRef.current;
    if (!carousel) return;
    carousel.scrollTo({ left: carousel.clientWidth * index, behavior: 'smooth' });
    setImageIndex(index);
  };

  const chooseSize = (value) => {
    setSize(value);
    setMissing(false);
  };

  const submit = () => {
    if (!available) return;
    if (!size) {
      setMissing(true);
      clearTimeout(missingTimer.current);
      missingTimer.current = setTimeout(() => setMissing(false), 600);
      return;
    }
    if (!add(product.code, size, qty)) return;
    showToast(
      `${labels.toastAdded} ${titleCase(product.shirt || product.name)} talle ${size}${qty > 1 ? ` ×${qty}` : ''}`,
      { label: labels.toastUndo, onClick: undoLast },
    );
    closeDialog();
  };

  const share = async () => {
    const url = `${window.location.href.split('#')[0]}#p-${product.code}`;
    const ok = await copyText(url);
    showToast(ok ? labels.productCopied : url);
  };

  return (
    <dialog
      className="ficha"
      ref={ref}
      onClose={handleClose}
      onClick={(event) => { if (event.target === ref.current) ref.current.close(); }}
      aria-labelledby="ficha-titulo"
    >
      <div className="ficha-grid">
        <div className="ficha-galeria">
          <div className="carrusel" ref={carouselRef}
               onScroll={(event) => {
                 const el = event.currentTarget;
                 if (!el.clientWidth) return;
                 setImageIndex(Math.round(el.scrollLeft / el.clientWidth));
               }}>
            {images.length ? images.map((url, index) => (
              <div key={`${url}-${index}`}>
                {broken[index] ? (
                  <ProductImage product={{ ...product, images: [] }} size={1200} />
                ) : (
                  <img
                    src={thumb(url, 1200)}
                    alt={`${product.name}${index ? `, foto ${index + 1}` : ''}`}
                    loading={index === 0 ? 'eager' : 'lazy'}
                    onError={() => setBroken((current) => ({ ...current, [index]: true }))}
                  />
                )}
              </div>
            )) : (
              <div><ProductImage product={product} size={1200} /></div>
            )}
          </div>

          {images.length > 1 ? (
            <div className="puntos-galeria" aria-hidden="true">
              {images.map((url, index) => (
                <span key={`${url}-dot-${index}`} className={index === imageIndex ? 'on' : ''} />
              ))}
            </div>
          ) : null}

          {images.length > 1 ? (
            <div className="miniaturas">
              {images.map((url, index) => (
                <button
                  key={`${url}-thumb-${index}`}
                  type="button"
                  aria-label={`Foto ${index + 1}`}
                  aria-current={index === imageIndex}
                  onClick={() => goToImage(index)}
                >
                  <img src={thumb(url, 160)} alt="" />
                </button>
              ))}
            </div>
          ) : null}
        </div>

        <div className="ficha-info">
          <div className="ficha-cab">
            <div>
              <div className="card-tipo">
                {titleCase(product.type)}
                {product.version ? ` · ${titleCase(product.version)}` : ''}
                {` · cód. ${product.code}`}
              </div>
              <h2 id="ficha-titulo">{titleCase(product.name)}</h2>
            </div>
            <button className="cerrar" type="button" onClick={() => ref.current?.close()} aria-label="Cerrar">
              <Icon name="close" />
            </button>
          </div>

          <div>
            <div className="precio">
              <b className="num">{money(product.price)}</b>
              {product.listPrice ? <s className="num">{money(product.listPrice)}</s> : null}
            </div>
            {product.listPrice ? (
              <div className="ahorro">
                Ahorrás {money(product.listPrice - product.price)} ({product.discount}% off)
              </div>
            ) : null}
          </div>

          {product.description ? <p className="ficha-desc">{product.description}</p> : null}

          <div>
            <div className="campo-lbl">
              <span>
                {product.soldOut
                  ? `${labels.productSize} · ${labels.productNoStock}`
                  : size ? `${labels.productSize} ${size}` : `${labels.productSize} · ${labels.productChooseSize}`}
              </span>
              <a
                className="link"
                href="#talles-info"
                onClick={() => {
                  ref.current?.close();
                  const details = document.getElementById('talles-info');
                  if (details) {
                    details.open = true;
                    details.scrollIntoView({ behavior: 'smooth', block: 'center' });
                  }
                }}
              >
                {labels.sizeGuideLink}
              </a>
            </div>
            <div className={`selector-talles${missing ? ' falta' : ''}`}>
              {ALL_SIZES.map((value) => {
                const has = product.sizes.includes(value);
                const last = has && product.lastUnits.includes(value);
                return (
                  <button
                    key={value}
                    type="button"
                    aria-pressed={size === value}
                    disabled={!has}
                    aria-label={has ? `Talle ${value}` : `Talle ${value}, sin stock`}
                    onClick={() => chooseSize(value)}
                  >
                    {value}
                    {last ? <span className="ult">ÚLTIMA</span> : null}
                  </button>
                );
              })}
            </div>
          </div>

          <div>
            <div className="campo-lbl"><span>{labels.productQuantity}</span></div>
            <div className="cantidad">
              <button type="button" onClick={() => setQty((value) => Math.max(1, value - 1))} aria-label="Una menos">−</button>
              <output className="num">{qty}</output>
              <button type="button" onClick={() => setQty((value) => Math.min(10, value + 1))} aria-label="Una más">+</button>
            </div>
          </div>

          {note ? <p className="ficha-nota">{note}</p> : null}

          <div className="ficha-acciones">
            <button className="btn btn-pri" type="button" onClick={submit} disabled={!available}>
              {!available
                ? labels.productSoldOut
                : size ? `${labels.productAdd} · ${money(product.price * qty)}` : labels.productAdd}
            </button>
            <div className="fila">
              <a className="btn btn-wa btn-chico" href={waLink(content.contact.whatsapp, consultMessage)}
                 target="_blank" rel="noopener noreferrer">
                <Icon name="whatsapp" />
                {labels.productAsk}
              </a>
              <button className="btn btn-sec btn-chico" type="button" onClick={share}>
                {labels.productCopyLink}
              </button>
            </div>
          </div>

          {related.list.length ? (
            <div className="relacionados">
              <h3>
                {related.sameType
                  ? `${labels.relatedSameType} ${titleCase(product.type).toLowerCase()}`
                  : labels.relatedOther}
              </h3>
              <div className="rel-lista">
                {related.list.map((item) => (
                  <button key={item.code} type="button" onClick={() => openProduct(item.code)}>
                    <span className="mini"><ProductImage product={item} size={300} /></span>
                    <span>{titleCase(item.shirt || item.name)}</span>
                    <b className="num">{money(item.price)}</b>
                  </button>
                ))}
              </div>
            </div>
          ) : null}
        </div>
      </div>
    </dialog>
  );
}
