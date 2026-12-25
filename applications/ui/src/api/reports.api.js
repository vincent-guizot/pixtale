import { api } from './axios';

export const reportsApi = {
  create: (payload) => api.post('/reports', payload).then((res) => res.data.data),
};
