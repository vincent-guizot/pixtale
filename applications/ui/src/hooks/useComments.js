import { useMutation, useQueryClient } from '@tanstack/react-query';
import { toast } from 'sonner';
import { commentsApi } from '@/api/comments.api';
import { getApiErrorMessage } from '@/api/axios';

export function useCreateComment(postId) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (payload) => {
      if (typeof payload === 'string') {
        return commentsApi.create({ postId, message: payload });
      }
      return commentsApi.create({
        postId,
        message: payload.message,
        parentId: payload.parentId ?? null,
      });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['posts', postId] });
      queryClient.invalidateQueries({ queryKey: ['posts', String(postId)] });
    },
    onError: (error) => toast.error(getApiErrorMessage(error)),
  });
}

export function useDeleteComment(postId) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (commentId) => commentsApi.remove(commentId),
    onSuccess: () => {
      toast.success('Comment dihapus');
      queryClient.invalidateQueries({ queryKey: ['posts', postId] });
      queryClient.invalidateQueries({ queryKey: ['posts', String(postId)] });
    },
    onError: (error) => toast.error(getApiErrorMessage(error)),
  });
}
