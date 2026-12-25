import { api } from './axios';

export const storiesApi = {
  getAll: () => api.get('/stories').then((res) => res.data.data),

  create: (fileOrPayload) => {
    if (typeof File !== 'undefined' && fileOrPayload instanceof File) {
      const formData = new FormData();
      formData.append('image', fileOrPayload);
      return api
        .post('/stories', formData, { headers: { 'Content-Type': 'multipart/form-data' } })
        .then((res) => res.data.data);
    }
    if (typeof FormData !== 'undefined' && fileOrPayload instanceof FormData) {
      return api
        .post('/stories', fileOrPayload, { headers: { 'Content-Type': 'multipart/form-data' } })
        .then((res) => res.data.data);
    }
    return api.post('/stories', fileOrPayload).then((res) => res.data.data);
  },

  markViewed: (id) => api.post(`/stories/${id}/view`).then((res) => res.data.data),

  remove: (id) => api.delete(`/stories/${id}`).then((res) => res.data),
};
