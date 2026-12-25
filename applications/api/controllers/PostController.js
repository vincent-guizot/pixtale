const postService = require('../services/PostService');
const ApiResponse = require('../utils/ApiResponse');
const { resolveUploadedMedia } = require('../utils/mediaStorage');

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

      if (req.file) {
        const uploaded = await resolveUploadedMedia(req.file, { folder: 'pixtale/posts' });
        imageUrl = uploaded.url;
      }

      if (!categoryId) {
        return ApiResponse.error(res, {
          message: 'Validation error',
          details: 'categoryId is required',
          statusCode: 400,
        });
      }

      const post = await postService.create(req.user, { caption, imageUrl, categoryId: Number(categoryId) });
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

      if (req.file) {
        const uploaded = await resolveUploadedMedia(req.file, { folder: 'pixtale/posts' });
        imageUrl = uploaded.url;
      }

      const post = await postService.update(req.params.id, req.user, {
        caption,
        imageUrl,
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
