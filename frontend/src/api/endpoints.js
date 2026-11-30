import { api } from './client';

// Cada grupo reúne las llamadas a la API por tema, para que los componentes no tengan que conocer las URLs.
// authApi: inicio de sesión y contraseña del administrador.
export const authApi = {
  login: (email, password) => api.post('/api/auth/login', { email, password }),
  me: () => api.get('/api/auth/me'),
  changePassword: (currentPassword, newPassword) =>
    api.post('/api/auth/change-password', { currentPassword, newPassword }),
};

// shopApi: lo que usa la tienda pública (catálogo, contenido, Mystery Boxes y registrar un pedido).
export const shopApi = {
  products: () => api.get('/api/products'),
  mysteryBoxes: () => api.get('/api/mystery-boxes'),
  content: () => api.get('/api/content'),
  createOrder: (order) => api.post('/api/orders', order),
};

// adminApi: solo para el panel de administración (el servidor exige un token de ADMIN en todas estas rutas).
export const adminApi = {
  stats: () => api.get('/api/admin/stats'),

  // Productos (incluye los desactivados, para poder reactivarlos).
  products: () => api.get('/api/admin/products'),
  createProduct: (p) => api.post('/api/admin/products', p),
  updateProduct: (id, p) => api.put(`/api/admin/products/${id}`, p),
  setProductActive: (id, active) => api.patch(`/api/admin/products/${id}/active`, { active }),
  deleteProduct: (id) => api.del(`/api/admin/products/${id}`),
  reorderProducts: (ids) => api.put('/api/admin/products/order', { ids }),
  bulkImport: (products) => api.post('/api/admin/products/bulk', { products }),

  // Mystery Boxes.
  createMysteryBox: (box) => api.post('/api/admin/mystery-boxes', box),
  updateMysteryBox: (id, box) => api.put(`/api/admin/mystery-boxes/${id}`, box),
  deleteMysteryBox: (id) => api.del(`/api/admin/mystery-boxes/${id}`),
  reorderMysteryBoxes: (ids) => api.put('/api/admin/mystery-boxes/order', { ids }),

  // Contenido editable de la tienda (textos, imágenes, secciones...).
  saveContent: (data) => api.put('/api/admin/content', data),

  // Pedidos.
  orders: () => api.get('/api/admin/orders'),
  setOrderStatus: (id, status) => api.patch(`/api/admin/orders/${id}/status`, { status }),

  // Subir un archivo: se envía como formulario (FormData), no como JSON.
  uploadImage: (file) => {
    const form = new FormData();
    form.append('file', file);
    return api.upload('/api/admin/uploads', form);
  },
};
