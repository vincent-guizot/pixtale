import { api } from './axios';

export const usersApi = {
  search: (params) =>
    api.get('/users', { params }).then((res) => ({
      users: Array.isArray(res.data.data) ? res.data.data : [],
      pagination: res.data.meta?.pagination ?? null,
    })),

  getByUsername: (username) =>
    api.get(`/users/${username}`).then((res) => res.data.data),

  toggleFollow: (userId) =>
    api.post(`/users/${userId}/follow`).then((res) => res.data.data),

  getFollowers: (userId) =>
    api.get(`/users/${userId}/followers`).then((res) => res.data.data),

  getFollowing: (userId) =>
    api.get(`/users/${userId}/following`).then((res) => res.data.data),

  getSuggestions: (limit = 5) =>
    api.get('/users/suggestions', { params: { limit } }).then((res) => res.data.data),
};
