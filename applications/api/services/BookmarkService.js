const db = require('../models');
const { Bookmark, Post, User, Category } = db;
const AppError = require('../utils/AppError');
const { likesCountAttribute, getIsLikedAttribute } = require('../utils/postAttributes');

/**
 * Validasi id dari URL: hanya bilangan bulat positif (tolak "12abc", "-1", "abc").
 * Mencegah error database 500 akibat cast integer yang gagal.
 */
function parsePostId(rawId) {
  const str = String(rawId ?? '').trim();
  if (!/^\d+$/.test(str) || Number(str) <= 0) {
    throw new AppError('Invalid post ID provided', 400);
  }
  return Number(str);
}

class BookmarkService {
  /**
   * Toggle bookmark: hapus kalau sudah ada, buat kalau belum.
   * Aman terhadap double-click/race condition berkat unique (userId, postId).
   */
  async toggleBookmark(currentUser, rawPostId) {
    const postId = parsePostId(rawPostId);

    const post = await Post.findByPk(postId, { attributes: ['id'] });
    if (!post) {
      throw new AppError('Post not found', 404);
    }

    const removed = await Bookmark.destroy({
      where: { userId: currentUser.id, postId },
    });

    if (removed > 0) {
      return { isBookmarked: false, message: 'Post removed from bookmarks' };
    }

    try {
      await Bookmark.create({ userId: currentUser.id, postId });
    } catch (err) {
      // Request paralel sudah membuat bookmark yang sama -> hasil akhirnya tetap "tersimpan"
      if (err.name !== 'SequelizeUniqueConstraintError') {
        throw err;
      }
    }

    return { isBookmarked: true, message: 'Post saved to bookmarks' };
  }

  /**
   * Semua post yang disimpan user login, terbaru di-bookmark lebih dulu.
   * Dikembalikan dalam bentuk objek Post (sama seperti GET /posts) plus `bookmarkedAt`,
   * sehingga frontend bisa langsung me-render-nya dengan komponen post yang sudah ada.
   */
  async getMyBookmarks(currentUser) {
    const bookmarks = await Bookmark.findAll({
      where: { userId: currentUser.id },
      include: [
        {
          model: Post,
          required: true,
          attributes: { include: [likesCountAttribute, getIsLikedAttribute(currentUser.id)] },
          include: [
            {
              model: User,
              attributes: ['id', 'username'],
              include: [{ model: db.Profile, attributes: ['id', 'fullName', 'avatarUrl'] }],
            },
            { model: Category, attributes: ['id', 'name'] },
          ],
        },
      ],
      order: [
        ['createdAt', 'DESC'],
        ['id', 'DESC'],
      ],
    });

    return bookmarks.map((bookmark) => ({
      ...bookmark.Post.toJSON(),
      isBookmarked: true,
      bookmarkedAt: bookmark.createdAt,
    }));
  }
}

module.exports = new BookmarkService();
