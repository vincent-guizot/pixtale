const db = require('../models');

/**
 * Atribut virtual (subquery) untuk model Post. Semua literal merujuk alias
 * tabel "Post", jadi bisa dipakai di query Post langsung maupun di include
 * `{ model: Post }` (mis. dari BookmarkService).
 */

// Subquery COUNT(*) ke tabel Likes, di-attach sebagai kolom virtual "likesCount"
const likesCountAttribute = [
  db.sequelize.literal(
    '(SELECT COUNT(*)::int FROM "Likes" WHERE "Likes"."postId" = "Post"."id")',
  ),
  'likesCount',
];

// Subquery EXISTS ke tabel Likes untuk mengecek apakah user yang sedang login sudah me-like post ini
const getIsLikedAttribute = (userId) => {
  if (!userId) {
    return [db.sequelize.literal('false'), 'isLiked'];
  }
  const cleanId = parseInt(userId, 10);
  return [
    db.sequelize.literal(
      `(SELECT EXISTS (SELECT 1 FROM "Likes" WHERE "Likes"."postId" = "Post"."id" AND "Likes"."userId" = ${cleanId}))`
    ),
    'isLiked',
  ];
};

// Subquery EXISTS ke tabel Bookmarks untuk mengecek apakah user yang sedang login sudah menyimpan post ini
const getIsBookmarkedAttribute = (userId) => {
  const cleanId = parseInt(userId, 10);
  if (!userId || Number.isNaN(cleanId)) {
    return [db.sequelize.literal('false'), 'isBookmarked'];
  }
  return [
    db.sequelize.literal(
      `(SELECT EXISTS (SELECT 1 FROM "Bookmarks" WHERE "Bookmarks"."postId" = "Post"."id" AND "Bookmarks"."userId" = ${cleanId}))`
    ),
    'isBookmarked',
  ];
};

module.exports = { likesCountAttribute, getIsLikedAttribute, getIsBookmarkedAttribute };
