import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { toast } from 'sonner';
import { adminApi } from '@/api/admin.api';
import { getApiErrorMessage } from '@/api/axios';

export function useAdminOverview() {
  return useQuery({
    queryKey: ['admin', 'overview'],
    queryFn: adminApi.getOverview,
  });
}

export function useAdminUsers(params) {
  return useQuery({
    queryKey: ['admin', 'users', params],
    queryFn: () => adminApi.getUsers(params),
  });
}

export function useUpdateUserRole() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ id, role }) => adminApi.updateUserRole(id, role),
    onSuccess: () => {
      toast.success('Role pengguna berhasil diperbarui');
      queryClient.invalidateQueries({ queryKey: ['admin', 'users'] });
      queryClient.invalidateQueries({ queryKey: ['admin', 'overview'] });
    },
    onError: (error) => toast.error(getApiErrorMessage(error)),
  });
}

export function useSuspendAdminUser() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ id, durationDays, reason }) =>
      adminApi.suspendUser(id, { durationDays, reason }),
    onSuccess: () => {
      toast.success('Akun pengguna berhasil ditangguhkan');
      queryClient.invalidateQueries({ queryKey: ['admin', 'users'] });
      queryClient.invalidateQueries({ queryKey: ['admin', 'overview'] });
      queryClient.invalidateQueries({ queryKey: ['admin', 'reports'] });
    },
    onError: (error) => toast.error(getApiErrorMessage(error)),
  });
}

export function useUnsuspendAdminUser() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (id) => adminApi.unsuspendUser(id),
    onSuccess: () => {
      toast.success('Akun pengguna berhasil diaktifkan kembali');
      queryClient.invalidateQueries({ queryKey: ['admin', 'users'] });
      queryClient.invalidateQueries({ queryKey: ['admin', 'overview'] });
      queryClient.invalidateQueries({ queryKey: ['admin', 'reports'] });
    },
    onError: (error) => toast.error(getApiErrorMessage(error)),
  });
}

export function useDeleteAdminUser() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (id) => adminApi.deleteUser(id),
    onSuccess: () => {
      toast.success('Pengguna berhasil dihapus');
      queryClient.invalidateQueries({ queryKey: ['admin', 'users'] });
      queryClient.invalidateQueries({ queryKey: ['admin', 'overview'] });
      queryClient.invalidateQueries({ queryKey: ['posts'] });
    },
    onError: (error) => toast.error(getApiErrorMessage(error)),
  });
}

export function useAdminPosts(params) {
  return useQuery({
    queryKey: ['admin', 'posts', params],
    queryFn: () => adminApi.getPosts(params),
  });
}

export function useDeleteAdminPost() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (id) => adminApi.deletePost(id),
    onSuccess: () => {
      toast.success('Postingan dihapus oleh Admin');
      queryClient.invalidateQueries({ queryKey: ['admin', 'posts'] });
      queryClient.invalidateQueries({ queryKey: ['admin', 'overview'] });
      queryClient.invalidateQueries({ queryKey: ['posts'] });
    },
    onError: (error) => toast.error(getApiErrorMessage(error)),
  });
}

export function useAdminStories(params) {
  return useQuery({
    queryKey: ['admin', 'stories', params],
    queryFn: () => adminApi.getStories(params),
  });
}

export function useDeleteAdminStory() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (id) => adminApi.deleteStory(id),
    onSuccess: () => {
      toast.success('Story dihapus oleh Admin');
      queryClient.invalidateQueries({ queryKey: ['admin', 'stories'] });
      queryClient.invalidateQueries({ queryKey: ['admin', 'overview'] });
      queryClient.invalidateQueries({ queryKey: ['stories'] });
    },
    onError: (error) => toast.error(getApiErrorMessage(error)),
  });
}

export function useAdminComments(params) {
  return useQuery({
    queryKey: ['admin', 'comments', params],
    queryFn: () => adminApi.getComments(params),
  });
}

export function useDeleteAdminComment() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (id) => adminApi.deleteComment(id),
    onSuccess: () => {
      toast.success('Komentar dihapus oleh Admin');
      queryClient.invalidateQueries({ queryKey: ['admin', 'comments'] });
      queryClient.invalidateQueries({ queryKey: ['admin', 'overview'] });
      queryClient.invalidateQueries({ queryKey: ['posts'] });
    },
    onError: (error) => toast.error(getApiErrorMessage(error)),
  });
}

export function useAdminReports(params) {
  return useQuery({
    queryKey: ['admin', 'reports', params],
    queryFn: () => adminApi.getReports(params),
  });
}

export function useResolveAdminReport() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ id, action, resolutionNote, durationDays }) =>
      adminApi.resolveReport(id, { action, resolutionNote, durationDays }),
    onSuccess: () => {
      toast.success('Laporan berhasil ditindaklanjuti');
      queryClient.invalidateQueries({ queryKey: ['admin', 'reports'] });
      queryClient.invalidateQueries({ queryKey: ['admin', 'overview'] });
      queryClient.invalidateQueries({ queryKey: ['admin', 'users'] });
      queryClient.invalidateQueries({ queryKey: ['admin', 'posts'] });
      queryClient.invalidateQueries({ queryKey: ['admin', 'stories'] });
      queryClient.invalidateQueries({ queryKey: ['admin', 'comments'] });
      queryClient.invalidateQueries({ queryKey: ['posts'] });
    },
    onError: (error) => toast.error(getApiErrorMessage(error)),
  });
}

export function useAdminMonitoring() {
  return useQuery({
    queryKey: ['admin', 'monitoring'],
    queryFn: adminApi.getMonitoring,
    refetchInterval: 15000,
  });
}

export function useAdminActivities() {
  return useQuery({
    queryKey: ['admin', 'activities'],
    queryFn: adminApi.getActivities,
    refetchInterval: 15000,
  });
}
