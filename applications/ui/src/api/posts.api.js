import { api } from './axios';

export const postsApi = {
  getAll: (params) =>
    api.get('/posts', { params }).then((res) => res.data.data),

  getPaginated: (params) =>
    api.get('/posts', { params }).then((res) => ({
      posts: Array.isArray(res.data.data) ? res.data.data : res.data.data?.posts ?? [],
      pagination: res.data.meta?.pagination ?? res.data.data?.pagination ?? null,
    })),

  getById: (id) =>
    api.get(`/posts/${id}`).then((res) => res.data.data),

  create: (payload) => {
    const isForm = typeof FormData !== 'undefined' && payload instanceof FormData;
    return api
      .post('/posts', payload, isForm ? { headers: { 'Content-Type': 'multipart/form-data' } } : undefined)
      .then((res) => res.data.data);
  },

  update: (id, payload) => {
    const isForm = typeof FormData !== 'undefined' && payload instanceof FormData;
    return api
      .put(`/posts/${id}`, payload, isForm ? { headers: { 'Content-Type': 'multipart/form-data' } } : undefined)
      .then((res) => res.data.data);
  },

  remove: (id) => api.delete(`/posts/${id}`).then((res) => res.data),
};
