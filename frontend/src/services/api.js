import axios from 'axios';

const api = axios.create({
  baseURL: '/api',
  timeout: 10000,
});

// Products API
export const productsApi = {
  getAll: (params) => api.get('/products', { params }),
  getById: (id) => api.get(`/products/${id}`),
  create: (data) => api.post('/products', data),
  update: (id, data) => api.put(`/products/${id}`, data),
  delete: (id) => api.delete(`/products/${id}`),
};

// Orders API
export const ordersApi = {
  getAll: (params) => api.get('/orders', { params }),
  getById: (id) => api.get(`/orders/${id}`),
  create: (data) => api.post('/orders', data),
  getDaily: () => api.get('/orders/daily'),
};

// Inventory API
export const inventoryApi = {
  getAll: (params) => api.get('/inventory', { params }),
  getLowStock: (params) => api.get('/inventory/low-stock', { params }),
  getExpiring: (params) => api.get('/inventory/expiring', { params }),
  updateStock: (id, data) => api.put(`/inventory/${id}`, data),
};

// Categories API
export const categoriesApi = {
  getAll: () => api.get('/categories'),
  create: (data) => api.post('/categories', data),
  delete: (id) => api.delete(`/categories/${id}`),
};

// Reports API
export const reportsApi = {
  getDaily: (params) => api.get('/reports/daily', { params }),
  getRange: (params) => api.get('/reports/range', { params }),
};

export default api;
