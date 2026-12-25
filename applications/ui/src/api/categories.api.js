import { api } from './axios';

export const categoriesApi = {
  getAll: () => api.get('/categories').then((res) => res.data.data),

  create: (payload) => api.post('/categories', payload).then((res) => res.data.data),

  update: (id, payload) => api.put(`/categories/${id}`, payload).then((res) => res.data.data),

  remove: (id) => api.delete(`/categories/${id}`).then((res) => res.data),
};
