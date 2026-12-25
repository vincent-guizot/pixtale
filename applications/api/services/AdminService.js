const { Op } = require('sequelize');
const db = require('../models');
const {
  User,
  Profile,
  Post,
  Category,
  Comment,
  Like,
  Bookmark,
  Story,
  StoryView,
  Report,
  sequelize,
} = db;
const AppError = require('../utils/AppError');
const { DEFAULT_PAGE, DEFAULT_LIMIT, MAX_LIMIT } = require('../constants');
const { likesCountAttribute } = require('../utils/postAttributes');

const ALLOWED_REPORT_ACTIONS = ['dismiss', 'resolve', 'delete_target', 'suspend_user'];

function normalizePage(page, limit) {
  const safePage = Math.max(1, parseInt(page, 10) || DEFAULT_PAGE);
  const safeLimit = Math.min(MAX_LIMIT, Math.max(1, parseInt(limit, 10) || DEFAULT_LIMIT));
  return {
    page: safePage,
    limit: safeLimit,
    offset: (safePage - 1) * safeLimit,
  };
}

function parsePositiveId(rawId, label = 'ID') {
  const str = String(rawId ?? '').trim();
  if (!/^[1-9]\d*$/.test(str)) {
    throw new AppError(`Invalid ${label} provided`, 400);
  }
  return parseInt(str, 10);
}

class AdminService {
  async getOverview() {
    const now = new Date();
    const [
      totalUsers,
      adminUsersCount,
      suspendedUsersCount,
      totalPosts,
      activeStoriesCount,
      totalStoriesCount,
      totalComments,
      totalLikes,
      totalBookmarks,
      totalCategories,
      openReportsCount,
      recentPosts,
      recentUsers,
    ] = await Promise.all([
      User.count(),
      User.count({ where: { role: 'admin' } }),
      User.count({ where: { isSuspended: true } }),
      Post.count(),
      Story.count({ where: { expiresAt: { [Op.gt]: now } } }),
      Story.count(),
      Comment.count(),
      Like.count(),
      Bookmark.count(),
      Category.count(),
      Report ? Report.count({ where: { status: 'open' } }) : Promise.resolve(0),
      Post.findAll({
        attributes: { include: [likesCountAttribute] },
        include: [
          { model: User, attributes: ['id', 'username'] },
          { model: Category, attributes: ['id', 'name'] },
        ],
        order: [['createdAt', 'DESC']],
        limit: 5,
      }),
      User.findAll({
        attributes: ['id', 'username', 'email', 'role', 'isSuspended', 'suspendedUntil', 'createdAt'],
        include: [{ model: Profile, attributes: ['id', 'fullName', 'avatarUrl'] }],
        order: [['createdAt', 'DESC']],
        limit: 5,
      }),
    ]);

    return {
      kpis: {
        totalUsers,
        adminUsersCount,
        memberUsersCount: Math.max(0, totalUsers - adminUsersCount),
        suspendedUsersCount,
        totalPosts,
        activeStoriesCount,
        totalStoriesCount,
        totalComments,
        totalLikes,
        totalBookmarks,
        totalCategories,
        openReportsCount,
      },
      recentPosts,
      recentUsers,
    };
  }

  async listUsers({ search = '', role = '', status = '', page, limit } = {}) {
    const { page: safePage, limit: safeLimit, offset } = normalizePage(page, limit);
    const where = {};

    if (role && ['admin', 'user'].includes(String(role).trim())) {
      where.role = String(role).trim();
    }

    if (status === 'suspended') {
      where.isSuspended = true;
    } else if (status === 'active') {
      where.isSuspended = false;
    }

    const cleanSearch = String(search || '').trim();
    if (cleanSearch) {
      where[Op.or] = [
        { username: { [Op.iLike]: `%${cleanSearch}%` } },
        { email: { [Op.iLike]: `%${cleanSearch}%` } },
        { '$Profile.fullName$': { [Op.iLike]: `%${cleanSearch}%` } },
      ];
    }

    const postsCountAttr = [
      sequelize.literal('(SELECT COUNT(*)::int FROM "Posts" WHERE "Posts"."userId" = "User"."id")'),
      'postsCount',
    ];

    const { count, rows } = await User.findAndCountAll({
      where,
      attributes: [
        'id',
        'username',
        'email',
        'role',
        'isSuspended',
        'suspendedUntil',
        'suspensionReason',
        'createdAt',
        postsCountAttr,
      ],
      include: [
        {
          model: Profile,
          attributes: ['id', 'fullName', 'bio', 'avatarUrl'],
          required: false,
        },
      ],
      order: [['createdAt', 'DESC']],
      limit: safeLimit,
      offset,
      subQuery: false,
      distinct: true,
    });

    return {
      users: rows,
      pagination: { page: safePage, limit: safeLimit, total: count },
    };
  }

  async updateUserRole(currentAdmin, rawUserId, nextRole) {
    const targetId = parsePositiveId(rawUserId, 'user ID');
    const cleanRole = String(nextRole || '').trim();
    if (!['admin', 'user'].includes(cleanRole)) {
      throw new AppError("Invalid role. Allowed values: 'admin' or 'user'", 400);
    }

    const user = await User.findByPk(targetId, {
      include: [{ model: Profile, attributes: ['id', 'fullName', 'avatarUrl'] }],
    });
    if (!user) {
      throw new AppError('User not found', 404);
    }

    if (Number(currentAdmin.id) === Number(user.id) && cleanRole !== 'admin') {
      throw new AppError('You cannot revoke your own admin role', 400);
    }

    await user.update({ role: cleanRole });
    return user;
  }

  async suspendUser(currentAdmin, rawUserId, { durationDays = null, reason = '' } = {}) {
    const targetId = parsePositiveId(rawUserId, 'user ID');
    if (Number(currentAdmin.id) === targetId) {
      throw new AppError('You cannot suspend your own account', 400);
    }

    const user = await User.findByPk(targetId, {
      include: [{ model: Profile, attributes: ['id', 'fullName', 'avatarUrl'] }],
    });
    if (!user) {
      throw new AppError('User not found', 404);
    }

    if (user.role === 'admin') {
      throw new AppError('Cannot suspend an admin account', 400);
    }

    let suspendedUntil = null;
    if (durationDays !== null && durationDays !== undefined && durationDays !== '' && durationDays !== 'permanent') {
      const days = parseInt(durationDays, 10);
      if (!Number.isInteger(days) || days < 1 || days > 365) {
        throw new AppError('durationDays must be an integer between 1 and 365, or null for permanent', 400);
      }
      suspendedUntil = new Date(Date.now() + days * 24 * 60 * 60 * 1000);
    }

    const cleanReason = String(reason || '').trim().slice(0, 500) || 'Pelanggaran pedoman komunitas';

    await user.update({
      isSuspended: true,
      suspendedUntil,
      suspensionReason: cleanReason,
    });

    return user;
  }

  async unsuspendUser(rawUserId) {
    const targetId = parsePositiveId(rawUserId, 'user ID');
    const user = await User.findByPk(targetId, {
      include: [{ model: Profile, attributes: ['id', 'fullName', 'avatarUrl'] }],
    });
    if (!user) {
      throw new AppError('User not found', 404);
    }

    await user.update({
      isSuspended: false,
      suspendedUntil: null,
      suspensionReason: null,
    });

    return user;
  }

  async deleteUser(currentAdmin, rawUserId) {
    const targetId = parsePositiveId(rawUserId, 'user ID');
    if (Number(currentAdmin.id) === targetId) {
      throw new AppError('You cannot delete your own account', 400);
    }

    const user = await User.findByPk(targetId);
    if (!user) {
      throw new AppError('User not found', 404);
    }

    await user.destroy();
    return true;
  }

  async listPosts({ search = '', categoryId, page, limit } = {}) {
    const { page: safePage, limit: safeLimit, offset } = normalizePage(page, limit);
    const where = {};

    if (categoryId) {
      where.categoryId = Number(categoryId);
    }

    const cleanSearch = String(search || '').trim();
    if (cleanSearch) {
      where.caption = { [Op.iLike]: `%${cleanSearch}%` };
    }

    const commentsCountAttr = [
      sequelize.literal('(SELECT COUNT(*)::int FROM "Comments" WHERE "Comments"."postId" = "Post"."id")'),
      'commentsCount',
    ];

    const { count, rows } = await Post.findAndCountAll({
      where,
      attributes: {
        include: [likesCountAttribute, commentsCountAttr],
      },
      include: [
        {
          model: User,
          attributes: ['id', 'username', 'email'],
          include: [{ model: Profile, attributes: ['id', 'fullName', 'avatarUrl'] }],
        },
        { model: Category, attributes: ['id', 'name'] },
      ],
      order: [['createdAt', 'DESC']],
      limit: safeLimit,
      offset,
      distinct: true,
    });

    return {
      posts: rows,
      pagination: { page: safePage, limit: safeLimit, total: count },
    };
  }

  async deletePost(rawPostId) {
    const postId = parsePositiveId(rawPostId, 'post ID');
    const post = await Post.findByPk(postId);
    if (!post) {
      throw new AppError('Post not found', 404);
    }
    await post.destroy();
    return true;
  }

  async listStories({ status = 'all', page, limit } = {}) {
    const { page: safePage, limit: safeLimit, offset } = normalizePage(page, limit);
    const now = new Date();
    const where = {};

    if (status === 'active') {
      where.expiresAt = { [Op.gt]: now };
    } else if (status === 'expired') {
      where.expiresAt = { [Op.lte]: now };
    }

    const { count, rows } = await Story.findAndCountAll({
      where,
      include: [
        {
          model: User,
          attributes: ['id', 'username', 'email'],
          include: [{ model: Profile, attributes: ['id', 'fullName', 'avatarUrl'] }],
        },
        {
          model: StoryView,
          attributes: ['viewerId', 'viewedAt'],
        },
      ],
      order: [['createdAt', 'DESC']],
      limit: safeLimit,
      offset,
      distinct: true,
    });

    const stories = rows.map((row) => {
      const plain = typeof row.toJSON === 'function' ? row.toJSON() : row;
      const views = Array.isArray(plain.StoryViews) ? plain.StoryViews : [];
      delete plain.StoryViews;
      return {
        ...plain,
        viewsCount: views.length,
        isActive: new Date(plain.expiresAt) > now,
      };
    });

    return {
      stories,
      pagination: { page: safePage, limit: safeLimit, total: count },
    };
  }

  async deleteStory(rawStoryId) {
    const storyId = parsePositiveId(rawStoryId, 'story ID');
    const story = await Story.findByPk(storyId);
    if (!story) {
      throw new AppError('Story not found', 404);
    }
    await story.destroy();
    return true;
  }

  async listComments({ search = '', page, limit } = {}) {
    const { page: safePage, limit: safeLimit, offset } = normalizePage(page, limit);
    const where = {};

    const cleanSearch = String(search || '').trim();
    if (cleanSearch) {
      where.message = { [Op.iLike]: `%${cleanSearch}%` };
    }

    const { count, rows } = await Comment.findAndCountAll({
      where,
      include: [
        {
          model: User,
          attributes: ['id', 'username', 'email'],
          include: [{ model: Profile, attributes: ['id', 'fullName', 'avatarUrl'] }],
        },
        {
          model: Post,
          attributes: ['id', 'caption', 'imageUrl'],
        },
      ],
      order: [['createdAt', 'DESC']],
      limit: safeLimit,
      offset,
      distinct: true,
    });

    return {
      comments: rows,
      pagination: { page: safePage, limit: safeLimit, total: count },
    };
  }

  async deleteComment(rawCommentId) {
    const commentId = parsePositiveId(rawCommentId, 'comment ID');
    const comment = await Comment.findByPk(commentId);
    if (!comment) {
      throw new AppError('Comment not found', 404);
    }
    await comment.destroy();
    return true;
  }

  async _hydrateReportTarget(report) {
    const { targetType, targetId } = report;
    if (targetType === 'post') {
      const post = await Post.findByPk(targetId, {
        attributes: ['id', 'caption', 'imageUrl', 'userId', 'createdAt'],
        include: [{ model: User, attributes: ['id', 'username'] }],
      });
      return post ? post.toJSON() : null;
    }
    if (targetType === 'comment') {
      const comment = await Comment.findByPk(targetId, {
        attributes: ['id', 'message', 'postId', 'userId', 'createdAt'],
        include: [{ model: User, attributes: ['id', 'username'] }],
      });
      return comment ? comment.toJSON() : null;
    }
    if (targetType === 'story') {
      const story = await Story.findByPk(targetId, {
        attributes: ['id', 'imageUrl', 'userId', 'expiresAt', 'createdAt'],
        include: [{ model: User, attributes: ['id', 'username'] }],
      });
      return story ? story.toJSON() : null;
    }
    if (targetType === 'user') {
      const targetUser = await User.findByPk(targetId, {
        attributes: ['id', 'username', 'email', 'role', 'isSuspended', 'suspendedUntil'],
        include: [{ model: Profile, attributes: ['id', 'fullName', 'avatarUrl'] }],
      });
      return targetUser ? targetUser.toJSON() : null;
    }
    return null;
  }

  async listReports({ status = 'open', targetType = '', page, limit } = {}) {
    const { page: safePage, limit: safeLimit, offset } = normalizePage(page, limit);
    const where = {};

    if (status && status !== 'all' && ['open', 'resolved', 'dismissed'].includes(status)) {
      where.status = status;
    }

    if (targetType && ['post', 'comment', 'story', 'user'].includes(targetType)) {
      where.targetType = targetType;
    }

    const { count, rows } = await Report.findAndCountAll({
      where,
      include: [
        {
          model: User,
          as: 'reporter',
          attributes: ['id', 'username', 'email'],
          include: [{ model: Profile, attributes: ['id', 'fullName', 'avatarUrl'] }],
        },
        {
          model: User,
          as: 'resolver',
          attributes: ['id', 'username'],
        },
      ],
      order: [['createdAt', 'DESC']],
      limit: safeLimit,
      offset,
      distinct: true,
    });

    const reports = await Promise.all(
      rows.map(async (row) => {
        const plain = typeof row.toJSON === 'function' ? row.toJSON() : row;
        const targetPreview = await this._hydrateReportTarget(plain);
        return {
          ...plain,
          targetPreview,
        };
      })
    );

    return {
      reports,
      pagination: { page: safePage, limit: safeLimit, total: count },
    };
  }

  async resolveReport(currentAdmin, rawReportId, { action, resolutionNote = '', durationDays = null } = {}) {
    const reportId = parsePositiveId(rawReportId, 'report ID');
    const cleanAction = String(action || '').trim().toLowerCase();

    if (!ALLOWED_REPORT_ACTIONS.includes(cleanAction)) {
      throw new AppError(
        `Invalid action. Allowed values: ${ALLOWED_REPORT_ACTIONS.join(', ')}`,
        400
      );
    }

    const report = await Report.findByPk(reportId);
    if (!report) {
      throw new AppError('Report not found', 404);
    }

    const now = new Date();
    const note = String(resolutionNote || '').trim().slice(0, 500) || null;

    if (cleanAction === 'dismiss') {
      await report.update({
        status: 'dismissed',
        resolvedBy: currentAdmin.id,
        resolutionNote: note || 'Laporan ditolak setelah peninjauan',
        resolvedAt: now,
      });
      return report;
    }

    if (cleanAction === 'delete_target') {
      if (report.targetType === 'user') {
        throw new AppError('Use suspend_user or user management to act on user reports', 400);
      }
      if (report.targetType === 'post') {
        const post = await Post.findByPk(report.targetId);
        if (post) await post.destroy();
      } else if (report.targetType === 'comment') {
        const comment = await Comment.findByPk(report.targetId);
        if (comment) await comment.destroy();
      } else if (report.targetType === 'story') {
        const story = await Story.findByPk(report.targetId);
        if (story) await story.destroy();
      }

      await Report.update(
        {
          status: 'resolved',
          resolvedBy: currentAdmin.id,
          resolutionNote: note || 'Konten dihapus oleh Admin',
          resolvedAt: now,
        },
        {
          where: {
            targetType: report.targetType,
            targetId: report.targetId,
            status: 'open',
          },
        }
      );

      await report.reload();
      return report;
    }

    if (cleanAction === 'suspend_user') {
      let targetUserId = null;
      if (report.targetType === 'user') {
        targetUserId = report.targetId;
      } else if (report.targetType === 'post') {
        const post = await Post.findByPk(report.targetId);
        targetUserId = post ? post.userId : null;
      } else if (report.targetType === 'comment') {
        const comment = await Comment.findByPk(report.targetId);
        targetUserId = comment ? comment.userId : null;
      } else if (report.targetType === 'story') {
        const story = await Story.findByPk(report.targetId);
        targetUserId = story ? story.userId : null;
      }

      if (!targetUserId) {
        throw new AppError('Target user could not be resolved for suspension', 404);
      }

      await this.suspendUser(currentAdmin, targetUserId, {
        durationDays,
        reason: note || `Laporan komunitas (${report.reason})`,
      });

      await Report.update(
        {
          status: 'resolved',
          resolvedBy: currentAdmin.id,
          resolutionNote: note || 'Akun ditangguhkan oleh Admin',
          resolvedAt: now,
        },
        {
          where: {
            targetType: report.targetType,
            targetId: report.targetId,
            status: 'open',
          },
        }
      );

      await report.reload();
      return report;
    }

    // cleanAction === 'resolve'
    await report.update({
      status: 'resolved',
      resolvedBy: currentAdmin.id,
      resolutionNote: note || 'Diselesaikan oleh Admin',
      resolvedAt: now,
    });
    return report;
  }
}

module.exports = new AdminService();
module.exports.ALLOWED_REPORT_ACTIONS = ALLOWED_REPORT_ACTIONS;
