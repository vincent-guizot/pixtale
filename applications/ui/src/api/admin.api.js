import { api } from './axios';

export const adminApi = {
  getOverview: () => api.get('/admin/overview').then((res) => res.data.data),

  getUsers: (params) =>
    api.get('/admin/users', { params }).then((res) => ({
      items: res.data.data ?? [],
      pagination: res.data.meta?.pagination ?? null,
    })),

  updateUserRole: (id, role) =>
    api.patch(`/admin/users/${id}/role`, { role }).then((res) => res.data.data),

  suspendUser: (id, payload) =>
    api.patch(`/admin/users/${id}/suspend`, payload).then((res) => res.data.data),

  unsuspendUser: (id) =>
    api.patch(`/admin/users/${id}/unsuspend`).then((res) => res.data.data),

  deleteUser: (id) => api.delete(`/admin/users/${id}`).then((res) => res.data),

  getPosts: (params) =>
    api.get('/admin/posts', { params }).then((res) => ({
      items: res.data.data ?? [],
      pagination: res.data.meta?.pagination ?? null,
    })),

  deletePost: (id) => api.delete(`/admin/posts/${id}`).then((res) => res.data),

  getStories: (params) =>
    api.get('/admin/stories', { params }).then((res) => ({
      items: res.data.data ?? [],
      pagination: res.data.meta?.pagination ?? null,
    })),

  deleteStory: (id) => api.delete(`/admin/stories/${id}`).then((res) => res.data),

  getComments: (params) =>
    api.get('/admin/comments', { params }).then((res) => ({
      items: res.data.data ?? [],
      pagination: res.data.meta?.pagination ?? null,
    })),

  deleteComment: (id) => api.delete(`/admin/comments/${id}`).then((res) => res.data),

  getReports: (params) =>
    api.get('/admin/reports', { params }).then((res) => ({
      items: res.data.data ?? [],
      pagination: res.data.meta?.pagination ?? null,
    })),

  resolveReport: (id, payload) =>
    api.patch(`/admin/reports/${id}`, payload).then((res) => res.data.data),

  getMonitoring: () => api.get('/monitoring').then((res) => res.data.data),

  getActivities: () =>
    api.get('/activities').then((res) => ({
      items: res.data.data ?? [],
      pagination: res.data.meta?.pagination ?? null,
    })),
};
