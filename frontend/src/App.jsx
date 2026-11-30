import { useEffect } from 'react';
import Announcement from './components/Announcement';
import AdminLogin from './components/AdminLogin';
import AdminPanel from './components/AdminPanel';
import Benefits from './components/Benefits';
import CartDialog from './components/CartDialog';
import Catalog from './components/Catalog';
import FloatingActions from './components/FloatingActions';
import Footer from './components/Footer';
import Header from './components/Header';
import Hero from './components/Hero';
import HowToBuy from './components/HowToBuy';
import MysteryDialog from './components/MysteryDialog';
import MysterySection from './components/MysterySection';
import Opinions from './components/Opinions';
import ProductDialog from './components/ProductDialog';
import { JerseyDefs } from './components/ProductImage';
import Toast from './components/Toast';
import { useAuth } from './context/AuthContext';
import { useCatalog } from './context/CatalogContext';
import { useUI } from './context/UIContext';

/**
 * Links directos:
 *   #p-CODIGO      abre la ficha de esa camiseta
 *   #mystery-sec   baja a la sección Mystery Box
 *   #talles-info   abre la guía de talles
 *   #admin         abre el acceso al panel (o el panel, si ya hay sesión)
 */
function useHashNavigation() {
  const { openProduct, setLoginOpen, setAdminOpen } = useUI();
  const { isAdmin } = useAuth();
  const { productByCode, loading } = useCatalog();

  // Ventanas y panel: se abren apenas cambia el hash (no dependen del catálogo cargado).
  useEffect(() => {
    const handle = () => {
      const hash = window.location.hash || '';
      if (hash.startsWith('#p-')) {
        const code = decodeURIComponent(hash.slice(3));
        if (productByCode(code)) openProduct(code);
        return;
      }
      if (hash === '#admin') {
        if (isAdmin) {
          // Si la sesión se restaura desde el token guardado, cerramos el login que se abrió
          // un instante antes (mientras /api/auth/me respondía) y mostramos el panel.
          setLoginOpen(false);
          setAdminOpen(true);
        } else {
          setLoginOpen(true);
        }
        return;
      }
      if (hash === '#talles-info') {
        const details = document.getElementById('talles-info');
        if (details) details.open = true;
      }
    };

    handle();
    window.addEventListener('hashchange', handle);
    return () => window.removeEventListener('hashchange', handle);
  }, [openProduct, isAdmin, setAdminOpen, setLoginOpen, productByCode]);

  // Secciones (#mystery-sec, #catalogo...). Se reintenta cuando el catálogo termina de cargar
  // porque la sección de Mystery Box no existe en el DOM hasta que llegan los packs.
  useEffect(() => {
    if (loading) return undefined;

    const scroll = () => {
      const hash = window.location.hash || '';
      const isDialog = hash.startsWith('#p-') || hash === '#admin' || hash === '#talles-info';
      if (!hash || isDialog) return;
      const target = document.getElementById(decodeURIComponent(hash.slice(1)));
      if (!target) return;
      // Con "reducir movimiento" activado en el sistema, saltamos directo (sin animación).
      const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
      target.scrollIntoView({ behavior: reduced ? 'auto' : 'smooth', block: 'start' });
    };

    // El efecto ya corre después de que React dibujó el DOM, así que no hace falta esperar.
    scroll();
    window.addEventListener('hashchange', scroll);
    return () => window.removeEventListener('hashchange', scroll);
  }, [loading, productByCode]);
}

/** Página completa de la tienda, en el mismo orden visual que el sitio original. */
export default function App() {
  useHashNavigation();

  return (
    <>
      <JerseyDefs />
      <a className="skip-link" href="#catalogo">Saltar al catálogo</a>

      <Announcement />
      <Header />
      <Hero />
      <Benefits />
      <Catalog />
      <MysterySection />
      <Opinions />
      <HowToBuy />
      <Footer />

      <FloatingActions />
      <Toast />

      <ProductDialog />
      <MysteryDialog />
      <CartDialog />

      <AdminLogin />
      <AdminPanel />
    </>
  );
}
