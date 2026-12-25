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
  sequelize,
} = db;
const AppError = require('../utils/AppError');
const { DEFAULT_PAGE, DEFAULT_LIMIT, MAX_LIMIT } = require('../constants');
const { likesCountAttribute } = require('../utils/postAttributes');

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
      totalPosts,
      activeStoriesCount,
      totalStoriesCount,
      totalComments,
      totalLikes,
      totalBookmarks,
      totalCategories,
      recentPosts,
      recentUsers,
    ] = await Promise.all([
      User.count(),
      User.count({ where: { role: 'admin' } }),
      Post.count(),
      Story.count({ where: { expiresAt: { [Op.gt]: now } } }),
      Story.count(),
      Comment.count(),
      Like.count(),
      Bookmark.count(),
      Category.count(),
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
        attributes: ['id', 'username', 'email', 'role', 'createdAt'],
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
        totalPosts,
        activeStoriesCount,
        totalStoriesCount,
        totalComments,
        totalLikes,
        totalBookmarks,
        totalCategories,
      },
      recentPosts,
      recentUsers,
    };
  }

  async listUsers({ search = '', role = '', page, limit } = {}) {
    const { page: safePage, limit: safeLimit, offset } = normalizePage(page, limit);
    const where = {};

    if (role && ['admin', 'user'].includes(String(role).trim())) {
      where.role = String(role).trim();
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
      attributes: ['id', 'username', 'email', 'role', 'createdAt', postsCountAttr],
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
}

module.exports = new AdminService();
