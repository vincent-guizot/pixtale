import { api } from './axios';

export const bookmarkApi = {
  /** Toggle simpan / batal simpan. Response: { isBookmarked, message } */
  toggleBookmark: (postId) =>
    api.post(`/posts/${postId}/bookmark`).then((res) => res.data.data),

  /** Daftar post tersimpan milik user login, terbaru di-bookmark lebih dulu. */
  getMyBookmarks: () =>
    api.get('/users/me/bookmarks').then((res) => res.data.data),
};
