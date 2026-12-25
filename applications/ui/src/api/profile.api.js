import { api } from './axios';

export const profileApi = {
  getMine: () => api.get('/profile').then((res) => res.data.data),

  update: (payload) => {
    const isForm = typeof FormData !== 'undefined' && payload instanceof FormData;
    return api
      .put('/profile', payload, isForm ? { headers: { 'Content-Type': 'multipart/form-data' } } : undefined)
      .then((res) => res.data.data);
  },

  changePassword: (payload) =>
    api.put('/profile/password', payload).then((res) => res.data.data),
};
