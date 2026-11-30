import React from 'react';
import ReactDOM from 'react-dom/client';
import App from './App';
import { AuthProvider } from './context/AuthContext';
import { CartProvider } from './context/CartContext';
import { CatalogProvider } from './context/CatalogContext';
import { UIProvider } from './context/UIContext';
import './luifa.css';
import './admin.css';

// Punto de entrada del frontend: React dibuja toda la tienda dentro del <div id="root"> de index.html.
//
// Los providers comparten estado con todos los componentes que envuelven (no hay que pasarlo por props):
//   UIProvider     → tema, buscador, ventanas abiertas y avisos.
//   AuthProvider   → sesión del administrador.
//   CatalogProvider→ productos, Mystery Boxes y contenido editable.
//   CartProvider   → pedido en curso (necesita el catálogo para conocer precios y stock).
//
// StrictMode solo actúa en desarrollo: ejecuta dos veces algunos efectos para detectar errores.
ReactDOM.createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <UIProvider>
      <AuthProvider>
        <CatalogProvider>
          <CartProvider>
            <App />
          </CartProvider>
        </CatalogProvider>
      </AuthProvider>
    </UIProvider>
  </React.StrictMode>,
);
