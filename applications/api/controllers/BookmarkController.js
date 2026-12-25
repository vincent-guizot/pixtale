const bookmarkService = require('../services/BookmarkService');
const ApiResponse = require('../utils/ApiResponse');

class BookmarkController {
  toggleBookmark = async (req, res, next) => {
    try {
      const result = await bookmarkService.toggleBookmark(req.user, req.params.id);
      return ApiResponse.success(res, {
        message: result.message,
        data: { isBookmarked: result.isBookmarked, message: result.message },
      });
    } catch (err) {
      next(err);
    }
  };

  getMyBookmarks = async (req, res, next) => {
    try {
      const posts = await bookmarkService.getMyBookmarks(req.user);
      return ApiResponse.success(res, {
        message: 'Bookmarks fetched successfully',
        data: posts,
      });
    } catch (err) {
      next(err);
    }
  };
}

module.exports = new BookmarkController();
