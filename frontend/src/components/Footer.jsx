import { useAuth } from '../context/AuthContext';
import { useCatalog } from '../context/CatalogContext';
import { useUI } from '../context/UIContext';
import { waLink } from '../utils';
import Payments from './Payments';

/** Pie de página: marca, links editables, contacto, medios de pago y acceso discreto al panel. */
export default function Footer() {
  const { content, patchFilters } = useCatalog();
  const { isAdmin } = useAuth();
  const { setLoginOpen, setAdminOpen } = useUI();
  const footer = content.footer;
  const contact = content.contact;
  const brand = content.brand;

  if (!footer?.enabled) return null;

  const instagram = String(contact.instagram || '').replace(/^@/, '');

  /** El link "Ofertas" además de bajar al catálogo deja el filtro de descuentos activo. */
  const onLink = (link) => (event) => {
    if (/oferta/i.test(link.label)) {
      patchFilters({ offers: true, type: '', suggestion: '' });
    } else if (link.href === '#talles-info') {
      const details = document.getElementById('talles-info');
      if (details) details.open = true;
    }
  };

  const openAdmin = () => {
    if (isAdmin) setAdminOpen(true);
    else setLoginOpen(true);
  };

  return (
    <footer className="pie">
      <div className="wrap">
        <div className="pie-grid">
          <div className="pie-marca">
            <img src={brand.logo} alt={brand.name} />
            <p>{footer.text || brand.description}</p>
          </div>

          <nav aria-label="Comprar">
            <h3>{footer.buyTitle}</h3>
            <ul>
              {footer.buyLinks?.map((link, index) => (
                <li key={index}>
                  <a href={link.href} onClick={onLink(link)}>{link.label}</a>
                </li>
              ))}
            </ul>
          </nav>

          <nav aria-label="Ayuda">
            <h3>{footer.helpTitle}</h3>
            <ul>
              {footer.helpLinks?.map((link, index) => (
                <li key={index}>
                  <a href={link.href} onClick={onLink(link)}>{link.label}</a>
                </li>
              ))}
            </ul>
          </nav>

          <div>
            <h3>{footer.contactTitle}</h3>
            <ul>
              {contact.whatsapp ? (
                <li>
                  <a href={waLink(contact.whatsapp, contact.whatsappMessage)} target="_blank" rel="noopener noreferrer">
                    WhatsApp <span className="num">{contact.whatsappDisplay}</span>
                  </a>
                </li>
              ) : null}
              {instagram ? (
                <li>
                  <a href={`https://instagram.com/${instagram}`} target="_blank" rel="noopener noreferrer">
                    Instagram @{instagram}
                  </a>
                </li>
              ) : null}
              {contact.location ? <li>{contact.location}</li> : null}
            </ul>
          </div>
        </div>

        {content.paymentMethods?.length ? (
          <div className="pie-pagos" style={{ display: 'grid', gap: 10, paddingBottom: 24 }}>
            <h3 style={{ margin: 0 }}>{footer.paymentsTitle}</h3>
            <Payments />
          </div>
        ) : null}

        <div className="pie-legal">
          <span>© {new Date().getFullYear()} Luifa Camisetas</span>
          <span>{footer.legal}</span>
          <button type="button" className="admin-nav-btn-quiet" onClick={openAdmin}>
            {isAdmin ? 'Panel' : 'Admin'}
          </button>
        </div>
      </div>
    </footer>
  );
}
