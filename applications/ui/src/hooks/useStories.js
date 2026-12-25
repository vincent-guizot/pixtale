'use client';

import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { toast } from 'sonner';
import { storiesApi } from '@/api/stories.api';
import { getApiErrorMessage } from '@/api/axios';

const STORIES_KEY = ['stories'];

export function useStories(options = {}) {
  return useQuery({
    queryKey: STORIES_KEY,
    queryFn: storiesApi.getAll,
    ...options,
  });
}

export function useCreateStory() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (fileOrPayload) => storiesApi.create(fileOrPayload),
    onSuccess: () => {
      toast.success('Story berhasil dibagikan (aktif 24 jam) ✨');
      queryClient.invalidateQueries({ queryKey: STORIES_KEY });
    },
    onError: (error) => toast.error(getApiErrorMessage(error)),
  });
}

export function useMarkStoryViewed() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (storyId) => storiesApi.markViewed(storyId),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: STORIES_KEY });
    },
  });
}

export function useDeleteStory() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (storyId) => storiesApi.remove(storyId),
    onSuccess: () => {
      toast.success('Story berhasil dihapus');
      queryClient.invalidateQueries({ queryKey: STORIES_KEY });
    },
    onError: (error) => toast.error(getApiErrorMessage(error)),
  });
}
