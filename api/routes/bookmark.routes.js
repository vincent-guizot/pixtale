const { Router } = require('express');
const bookmarkController = require('../controllers/BookmarkController');
const authenticate = require('../middlewares/authenticate');

/**
 * Di-mount di root ('/') karena path-nya menempel ke dua resource berbeda.
 * Didaftarkan sebelum userRoutes supaya /users/me/bookmarks tidak tertangkap
 * route dinamis lain di /users.
 */
const router = Router();

router.post('/posts/:id/bookmark', authenticate, bookmarkController.toggleBookmark);
router.get('/users/me/bookmarks', authenticate, bookmarkController.getMyBookmarks);

module.exports = router;
