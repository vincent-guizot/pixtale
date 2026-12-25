const adminService = require('../services/AdminService');
const ApiResponse = require('../utils/ApiResponse');

class AdminController {
  getOverview = async (req, res, next) => {
    try {
      const overview = await adminService.getOverview();
      return ApiResponse.success(res, {
        message: 'Admin overview fetched successfully',
        data: overview,
      });
    } catch (err) {
      next(err);
    }
  };

  listUsers = async (req, res, next) => {
    try {
      const { search, role, status, page, limit } = req.query;
      const result = await adminService.listUsers({ search, role, status, page, limit });
      const p = result.pagination;
      return ApiResponse.success(res, {
        message: 'Admin users fetched successfully',
        data: result.users,
        meta: { pagination: ApiResponse.buildPagination(p.page, p.limit, p.total) },
      });
    } catch (err) {
      next(err);
    }
  };

  updateUserRole = async (req, res, next) => {
    try {
      const { role } = req.body;
      const updated = await adminService.updateUserRole(req.user, req.params.id, role);
      return ApiResponse.success(res, {
        message: 'User role updated successfully',
        data: updated,
      });
    } catch (err) {
      next(err);
    }
  };

  suspendUser = async (req, res, next) => {
    try {
      const { durationDays, reason } = req.body;
      const updated = await adminService.suspendUser(req.user, req.params.id, {
        durationDays,
        reason,
      });
      return ApiResponse.success(res, {
        message: 'User suspended successfully',
        data: updated,
      });
    } catch (err) {
      next(err);
    }
  };

  unsuspendUser = async (req, res, next) => {
    try {
      const updated = await adminService.unsuspendUser(req.params.id);
      return ApiResponse.success(res, {
        message: 'User unsuspended successfully',
        data: updated,
      });
    } catch (err) {
      next(err);
    }
  };

  deleteUser = async (req, res, next) => {
    try {
      await adminService.deleteUser(req.user, req.params.id);
      return ApiResponse.success(res, {
        message: 'User deleted successfully',
        data: null,
      });
    } catch (err) {
      next(err);
    }
  };

  listPosts = async (req, res, next) => {
    try {
      const { search, categoryId, page, limit } = req.query;
      const result = await adminService.listPosts({ search, categoryId, page, limit });
      const p = result.pagination;
      return ApiResponse.success(res, {
        message: 'Admin posts fetched successfully',
        data: result.posts,
        meta: { pagination: ApiResponse.buildPagination(p.page, p.limit, p.total) },
      });
    } catch (err) {
      next(err);
    }
  };

  deletePost = async (req, res, next) => {
    try {
      await adminService.deletePost(req.params.id);
      return ApiResponse.success(res, {
        message: 'Post deleted by admin successfully',
        data: null,
      });
    } catch (err) {
      next(err);
    }
  };

  listStories = async (req, res, next) => {
    try {
      const { status, page, limit } = req.query;
      const result = await adminService.listStories({ status, page, limit });
      const p = result.pagination;
      return ApiResponse.success(res, {
        message: 'Admin stories fetched successfully',
        data: result.stories,
        meta: { pagination: ApiResponse.buildPagination(p.page, p.limit, p.total) },
      });
    } catch (err) {
      next(err);
    }
  };

  deleteStory = async (req, res, next) => {
    try {
      await adminService.deleteStory(req.params.id);
      return ApiResponse.success(res, {
        message: 'Story deleted by admin successfully',
        data: null,
      });
    } catch (err) {
      next(err);
    }
  };

  listComments = async (req, res, next) => {
    try {
      const { search, page, limit } = req.query;
      const result = await adminService.listComments({ search, page, limit });
      const p = result.pagination;
      return ApiResponse.success(res, {
        message: 'Admin comments fetched successfully',
        data: result.comments,
        meta: { pagination: ApiResponse.buildPagination(p.page, p.limit, p.total) },
      });
    } catch (err) {
      next(err);
    }
  };

  deleteComment = async (req, res, next) => {
    try {
      await adminService.deleteComment(req.params.id);
      return ApiResponse.success(res, {
        message: 'Comment deleted by admin successfully',
        data: null,
      });
    } catch (err) {
      next(err);
    }
  };

  listReports = async (req, res, next) => {
    try {
      const { status, targetType, page, limit } = req.query;
      const result = await adminService.listReports({ status, targetType, page, limit });
      const p = result.pagination;
      return ApiResponse.success(res, {
        message: 'Admin reports fetched successfully',
        data: result.reports,
        meta: { pagination: ApiResponse.buildPagination(p.page, p.limit, p.total) },
      });
    } catch (err) {
      next(err);
    }
  };

  resolveReport = async (req, res, next) => {
    try {
      const { action, resolutionNote, durationDays } = req.body;
      const updated = await adminService.resolveReport(req.user, req.params.id, {
        action,
        resolutionNote,
        durationDays,
      });
      return ApiResponse.success(res, {
        message: 'Report updated successfully',
        data: updated,
      });
    } catch (err) {
      next(err);
    }
  };
}

module.exports = new AdminController();
