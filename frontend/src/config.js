// Dirección del backend. Viene de la variable VITE_API_URL (Netlify / archivo .env); en desarrollo es localhost:8080.
// Vite reemplaza import.meta.env.VITE_* al compilar. Se le quita la barra final por si la pegaron con "/".
export const API_URL = (import.meta.env.VITE_API_URL || 'http://localhost:8080').replace(/\/+$/, '');

// Talles posibles, de menor a mayor. El backend valida exactamente esta lista.
export const ALL_SIZES = ['S', 'M', 'L', 'XL', 'XXL', '3XL', '4XL'];

// Talles grandes: en las tarjetas solo se muestran si el producto realmente los tiene.
export const LARGE_SIZES = ['3XL', '4XL'];

// Tipos de camiseta que entiende la tienda. El catálogo real también vende MLB, NFL, NHL y street.
export const PRODUCT_TYPES = [
  { value: 'FUTBOL', label: 'Fútbol' },
  { value: 'BASQUET', label: 'Básquet' },
  { value: 'MLB', label: 'Béisbol (MLB)' },
  { value: 'NFL', label: 'Fútbol americano (NFL)' },
  { value: 'NHL', label: 'Hockey (NHL)' },
  { value: 'STREET', label: 'Street' },
];

// Claves de localStorage usadas por la tienda.
export const STORAGE = {
  cart: 'luifa-pedido',
  favorites: 'luifa-favs',
  viewed: 'luifa-vistos',
  theme: 'luifa-tema',
  data: 'luifa-datos',
};
