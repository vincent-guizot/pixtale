'use client';

import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { toast } from 'sonner';
import { bookmarkApi } from '@/api/bookmark.api';
import { getApiErrorMessage } from '@/api/axios';
import { useAuthStore } from '@/stores/authStore';

const POSTS_KEY = ['posts'];
const BOOKMARKS_KEY = ['bookmarks'];

// userId ikut di key supaya cache tersimpan tidak "bocor" antar akun setelah logout/login
export const myBookmarksKey = (userId) => ['bookmarks', 'me', userId ?? 'guest'];

/**
 * Mengubah flag isBookmarked milik satu post di data cache apa pun bentuknya:
 * - array post            -> GET /posts (tanpa paginasi)
 * - { posts, pagination } -> GET /posts?page=&limit=
 * - objek post tunggal    -> GET /posts/:id
 */
export function setBookmarkFlag(data, postId, isBookmarked) {
  if (!data) return data;
  const targetId = Number(postId);
  const patch = (post) =>
    post && Number(post.id) === targetId ? { ...post, isBookmarked } : post;

  if (Array.isArray(data)) return data.map(patch);
  if (Array.isArray(data.pages)) {
    return {
      ...data,
      pages: data.pages.map((page) => setBookmarkFlag(page, postId, isBookmarked)),
    };
  }
  if (Array.isArray(data.posts)) return { ...data, posts: data.posts.map(patch) };
  if (Number(data.id) === targetId) return { ...data, isBookmarked };
  return data;
}

export function useMyBookmarks(options = {}) {
  const userId = useAuthStore((s) => s.user?.id);
  const isAuthenticated = useAuthStore((s) => s.isAuthenticated);
  const { enabled = true, ...rest } = options;

  return useQuery({
    queryKey: myBookmarksKey(userId),
    queryFn: () => bookmarkApi.getMyBookmarks(),
    enabled: isAuthenticated && Boolean(userId) && enabled,
    ...rest,
  });
}

/**
 * Toggle bookmark dengan optimistic update:
 * 1. Flag isBookmarked di semua cache post langsung dibalik (UI instan).
 * 2. Kalau batal simpan, post juga langsung hilang dari list "Tersimpan".
 * 3. Gagal -> rollback ke snapshot. Selesai -> invalidate posts & bookmarks.
 *
 * Pemakaian: mutate({ postId, isBookmarked: <status saat ini> })
 */
export function useToggleBookmark() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ postId }) => bookmarkApi.toggleBookmark(postId),

    onMutate: async ({ postId, isBookmarked }) => {
      const nextValue = !isBookmarked;

      await Promise.all([
        queryClient.cancelQueries({ queryKey: POSTS_KEY }),
        queryClient.cancelQueries({ queryKey: BOOKMARKS_KEY }),
      ]);

      const previousPosts = queryClient.getQueriesData({ queryKey: POSTS_KEY });
      const previousBookmarks = queryClient.getQueriesData({ queryKey: BOOKMARKS_KEY });

      queryClient.setQueriesData({ queryKey: POSTS_KEY }, (data) =>
        setBookmarkFlag(data, postId, nextValue)
      );

      if (!nextValue) {
        queryClient.setQueriesData({ queryKey: BOOKMARKS_KEY }, (data) =>
          Array.isArray(data) ? data.filter((post) => Number(post.id) !== Number(postId)) : data
        );
      }

      return { previousPosts, previousBookmarks };
    },

    onError: (error, _variables, context) => {
      context?.previousPosts?.forEach(([key, data]) => queryClient.setQueryData(key, data));
      context?.previousBookmarks?.forEach(([key, data]) => queryClient.setQueryData(key, data));
      toast.error(getApiErrorMessage(error));
    },

    onSuccess: (result, { postId }) => {
      // Samakan cache dengan status final dari server
      queryClient.setQueriesData({ queryKey: POSTS_KEY }, (data) =>
        setBookmarkFlag(data, postId, result.isBookmarked)
      );
      toast.success(result.isBookmarked ? 'Post disimpan' : 'Post dihapus dari Tersimpan');
    },

    onSettled: () => {
      queryClient.invalidateQueries({ queryKey: POSTS_KEY });
      queryClient.invalidateQueries({ queryKey: BOOKMARKS_KEY });
    },
  });
}
