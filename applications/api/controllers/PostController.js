const postService = require('../services/PostService');
const ApiResponse = require('../utils/ApiResponse');
const { resolveUploadedMedia } = require('../utils/mediaStorage');

function parseBodyMediaUrls(raw) {
  if (raw === undefined || raw === null || raw === '') return undefined;
  if (Array.isArray(raw)) return raw;
  const trimmed = String(raw).trim();
  if (!trimmed) return undefined;
  if (trimmed.startsWith('[')) {
    try {
      const parsed = JSON.parse(trimmed);
      return Array.isArray(parsed) ? parsed : [trimmed];
    } catch {
      return [trimmed];
    }
  }
  return [trimmed];
}

class PostController {
  getAll = async (req, res, next) => {
    try {
      const { categoryId, userId, search, tag, page, limit, feed } = req.query;
      const currentUserId = req.user ? req.user.id : null;
      const result = await postService.findAll({
        categoryId,
        userId,
        search,
        tag,
        page,
        limit,
        currentUserId,
        feed,
      });
      if (result && result.pagination && Array.isArray(result.posts)) {
        const p = result.pagination;
        return ApiResponse.success(res, {
          message: 'Posts fetched successfully',
          data: result.posts,
          meta: {
            pagination: ApiResponse.buildPagination(p.page, p.limit, p.total),
          },
        });
      }
      return ApiResponse.success(res, { message: 'Posts fetched successfully', data: result });
    } catch (err) {
      next(err);
    }
  };

  getById = async (req, res, next) => {
    try {
      const currentUserId = req.user ? req.user.id : null;
      const post = await postService.findById(req.params.id, currentUserId);
      return ApiResponse.success(res, { message: 'Post fetched successfully', data: post });
    } catch (err) {
      next(err);
    }
  };

  create = async (req, res, next) => {
    try {
      let { caption, imageUrl, categoryId } = req.body;
      let mediaUrls = parseBodyMediaUrls(req.body.mediaUrls);

      const files = Array.isArray(req.files) && req.files.length > 0
        ? req.files
        : req.file
          ? [req.file]
          : [];

      if (files.length > 0) {
        if (files.length > postService.MAX_POST_MEDIA) {
          return ApiResponse.error(res, {
            message: 'Validation error',
            details: `Maximum ${postService.MAX_POST_MEDIA} photos allowed per post`,
            statusCode: 400,
          });
        }
        const uploadedList = await Promise.all(
          files.map((file) => resolveUploadedMedia(file, { folder: 'pixtale/posts' }))
        );
        const uploadedUrls = uploadedList.map((u) => u.url);
        mediaUrls = [...(mediaUrls || []), ...uploadedUrls];
        imageUrl = mediaUrls[0];
      }

      if (!categoryId) {
        return ApiResponse.error(res, {
          message: 'Validation error',
          details: 'categoryId is required',
          statusCode: 400,
        });
      }

      const post = await postService.create(req.user, {
        caption,
        imageUrl,
        mediaUrls,
        categoryId: Number(categoryId),
      });
      return ApiResponse.success(res, {
        message: 'Post created successfully',
        data: post,
        statusCode: 201,
      });
    } catch (err) {
      next(err);
    }
  };

  update = async (req, res, next) => {
    try {
      let { caption, imageUrl, categoryId } = req.body;
      let mediaUrls = parseBodyMediaUrls(req.body.mediaUrls);

      const files = Array.isArray(req.files) && req.files.length > 0
        ? req.files
        : req.file
          ? [req.file]
          : [];

      if (files.length > 0) {
        if (files.length > postService.MAX_POST_MEDIA) {
          return ApiResponse.error(res, {
            message: 'Validation error',
            details: `Maximum ${postService.MAX_POST_MEDIA} photos allowed per post`,
            statusCode: 400,
          });
        }
        const uploadedList = await Promise.all(
          files.map((file) => resolveUploadedMedia(file, { folder: 'pixtale/posts' }))
        );
        const uploadedUrls = uploadedList.map((u) => u.url);
        mediaUrls = [...(mediaUrls || []), ...uploadedUrls];
        imageUrl = mediaUrls[0];
      }

      const post = await postService.update(req.params.id, req.user, {
        caption,
        imageUrl,
        mediaUrls,
        categoryId: categoryId ? Number(categoryId) : undefined,
      });

      return ApiResponse.success(res, { message: 'Post updated successfully', data: post });
    } catch (err) {
      next(err);
    }
  };

  delete = async (req, res, next) => {
    try {
      await postService.delete(req.params.id, req.user);
      return ApiResponse.success(res, { message: 'Post deleted successfully', data: null });
    } catch (err) {
      next(err);
    }
  };
}

module.exports = new PostController();
