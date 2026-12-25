import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';

vi.mock('@/api/bookmark.api', () => ({
  bookmarkApi: {
    toggleBookmark: vi.fn(),
    getMyBookmarks: vi.fn(),
  },
}));

vi.mock('sonner', () => ({ toast: { success: vi.fn(), error: vi.fn() } }));

import { bookmarkApi } from '@/api/bookmark.api';
import { setBookmarkFlag } from '@/hooks/useBookmarks';
import { BookmarkButton } from '@/components/posts/BookmarkButton';
import { useAuthStore } from '@/stores/authStore';

function renderWithClient(ui, queryClient = new QueryClient({ defaultOptions: { queries: { retry: false } } })) {
  return { queryClient, ...render(<QueryClientProvider client={queryClient}>{ui}</QueryClientProvider>) };
}

describe('setBookmarkFlag', () => {
  it('patches a post inside a plain array (GET /posts)', () => {
    const data = [{ id: 1, isBookmarked: false }, { id: 2, isBookmarked: false }];
    const result = setBookmarkFlag(data, 2, true);
    expect(result[1].isBookmarked).toBe(true);
    expect(result[0]).toBe(data[0]); // post lain tidak disentuh
  });

  it('patches a post inside a paginated response', () => {
    const data = { posts: [{ id: 5, isBookmarked: true }], pagination: { page: 1 } };
    const result = setBookmarkFlag(data, '5', false);
    expect(result.posts[0].isBookmarked).toBe(false);
    expect(result.pagination).toEqual({ page: 1 });
  });

  it('patches a single post object (GET /posts/:id) and ignores other ids', () => {
    expect(setBookmarkFlag({ id: 9, isBookmarked: false }, 9, true).isBookmarked).toBe(true);
    const other = { id: 3, isBookmarked: false };
    expect(setBookmarkFlag(other, 9, true)).toBe(other);
    expect(setBookmarkFlag(undefined, 9, true)).toBeUndefined();
  });
});

describe('BookmarkButton', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    useAuthStore.setState({ token: 't', user: { id: 1, username: 'jane' }, isAuthenticated: true });
  });

  it('renders inactive and active states', () => {
    const { rerender, queryClient } = renderWithClient(<BookmarkButton postId={1} isBookmarked={false} />);
    const button = screen.getByRole('button', { name: 'Simpan post' });
    expect(button).toHaveAttribute('aria-pressed', 'false');

    rerender(
      <QueryClientProvider client={queryClient}>
        <BookmarkButton postId={1} isBookmarked />
      </QueryClientProvider>
    );
    const active = screen.getByRole('button', { name: 'Hapus dari Tersimpan' });
    expect(active).toHaveAttribute('aria-pressed', 'true');
    expect(active.querySelector('svg')).toHaveClass('fill-current');
  });

  it('optimistically flips cached posts, calls the API, and does not bubble the click', async () => {
    bookmarkApi.toggleBookmark.mockResolvedValue({ isBookmarked: true, message: 'ok' });
    const queryClient = new QueryClient({ defaultOptions: { queries: { retry: false } } });
    queryClient.setQueryData(['posts', undefined], [{ id: 1, isBookmarked: false }]);

    const parentClick = vi.fn();
    renderWithClient(
      <div onClick={parentClick}>
        <BookmarkButton postId={1} isBookmarked={false} />
      </div>,
      queryClient
    );

    fireEvent.click(screen.getByRole('button', { name: 'Simpan post' }));

    await waitFor(() => expect(bookmarkApi.toggleBookmark).toHaveBeenCalledWith(1));
    expect(queryClient.getQueryData(['posts', undefined])[0].isBookmarked).toBe(true);
    expect(parentClick).not.toHaveBeenCalled();
  });

  it('rolls back the optimistic update when the API fails', async () => {
    bookmarkApi.toggleBookmark.mockRejectedValue(new Error('boom'));
    const queryClient = new QueryClient({ defaultOptions: { queries: { retry: false } } });
    queryClient.setQueryData(['posts', 1], { id: 1, isBookmarked: true });
    queryClient.setQueryData(['bookmarks', 'me', 1], [{ id: 1, isBookmarked: true }]);

    renderWithClient(<BookmarkButton postId={1} isBookmarked />, queryClient);
    fireEvent.click(screen.getByRole('button', { name: 'Hapus dari Tersimpan' }));

    await waitFor(() => expect(bookmarkApi.toggleBookmark).toHaveBeenCalled());
    await waitFor(() => {
      expect(queryClient.getQueryData(['posts', 1]).isBookmarked).toBe(true);
      expect(queryClient.getQueryData(['bookmarks', 'me', 1])).toHaveLength(1);
    });
  });
});
