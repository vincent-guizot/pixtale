const { Op } = require('sequelize');
const db = require('../models');
const { Post, User, Profile, Category, Comment } = db;
const AppError = require('../utils/AppError');
const { MAX_LIMIT } = require('../constants');
const {
  likesCountAttribute,
  getIsLikedAttribute,
  getIsBookmarkedAttribute,
} = require('../utils/postAttributes');

function normalizeHashtag(rawTag) {
  return String(rawTag || '')
    .trim()
    .replace(/^#+/, '')
    .replace(/[^a-zA-Z0-9_]/g, '');
}

class PostService {
  async findAll({ categoryId, userId, search, tag, page, limit, currentUserId, feed } = {}) {
    const where = {};
    if (categoryId) {
      where.categoryId = Number(categoryId);
    }
    if (userId) {
      where.userId = Number(userId);
    }
    if (feed === 'following') {
      if (!currentUserId) {
        where.userId = -1;
      } else {
        const cleanCurrentUserId = parseInt(currentUserId, 10);
        const myFollows = await db.Follow.findAll({
          where: { followerId: cleanCurrentUserId },
          attributes: ['followingId'],
        });
        const followingIds = myFollows.map((item) => item.followingId);
        where.userId = { [Op.in]: followingIds };
      }
    }

    const captionConditions = [];
    if (search && String(search).trim()) {
      captionConditions.push({ caption: { [Op.iLike]: `%${String(search).trim()}%` } });
    }
    if (tag && String(tag).trim()) {
      const cleanTag = normalizeHashtag(tag);
      if (cleanTag) {
        captionConditions.push({
          caption: { [Op.iRegexp]: `(^|[^a-zA-Z0-9_])#${cleanTag}([^a-zA-Z0-9_]|$)` },
        });
      }
    }
    if (captionConditions.length === 1) {
      where.caption = captionConditions[0].caption;
    } else if (captionConditions.length > 1) {
      where[Op.and] = captionConditions;
    }

    const attributes = {
      include: [
        likesCountAttribute,
        getIsLikedAttribute(currentUserId),
        getIsBookmarkedAttribute(currentUserId),
      ],
    };

    const include = [
      {
        model: User,
        attributes: ['id', 'username'],
        include: [{ model: Profile, attributes: ['id', 'fullName', 'avatarUrl'] }],
      },
      { model: Category, attributes: ['id', 'name'] },
    ];

    const order = [['createdAt', 'DESC']];

    if (page || limit) {
      const pageNum = Math.max(1, parseInt(page, 10) || 1);
      const limitNum = Math.min(MAX_LIMIT, Math.max(1, parseInt(limit, 10) || 10));
      const offset = (pageNum - 1) * limitNum;

      const { count, rows } = await Post.findAndCountAll({
        where,
        attributes,
        include,
        order,
        limit: limitNum,
        offset,
        distinct: true,
      });

      return {
        posts: rows,
        pagination: {
          total: count,
          page: pageNum,
          limit: limitNum,
          totalPages: Math.ceil(count / limitNum),
        },
      };
    }

    return Post.findAll({
      where,
      attributes,
      include,
      order,
    });
  }

  async findById(id, currentUserId = null) {
    const postId = parseInt(id, 10);
    if (!Number.isInteger(postId) || postId <= 0) {
      throw new AppError('Invalid post ID provided', 400);
    }

    const post = await this._getPostOr404(postId, {
      attributes: {
        include: [
          likesCountAttribute,
          getIsLikedAttribute(currentUserId),
          getIsBookmarkedAttribute(currentUserId),
        ],
      },
      include: [
        {
          model: User,
          attributes: ['id', 'username'],
          include: [{ model: Profile, attributes: ['id', 'fullName', 'avatarUrl'] }],
        },
        { model: Category, attributes: ['id', 'name'] },
        {
          model: Comment,
          include: [
            {
              model: User,
              attributes: ['id', 'username'],
              include: [{ model: Profile, attributes: ['id', 'fullName', 'avatarUrl'] }],
            },
          ],
        },
        {
          model: User,
          as: 'likedBy',
          attributes: ['id', 'username'],
          through: { attributes: [] },
        },
      ],
    });
    return post;
  }

  async create(currentUser, { caption, imageUrl, categoryId }) {
    const category = await Category.findByPk(categoryId);
    if (!category) {
      throw new AppError('Category not found', 404, 'categoryId does not exist');
    }

    return Post.create({
      caption,
      imageUrl,
      categoryId,
      userId: currentUser.id,
    });
  }

  async update(postId, currentUser, payload) {
    const post = await this._getOwnedPost(postId, currentUser, {
      allowAdmin: false,
    });
    await post.update({
      ...(payload.caption !== undefined && { caption: payload.caption }),
      ...(payload.imageUrl !== undefined && { imageUrl: payload.imageUrl }),
      ...(payload.categoryId !== undefined && {
        categoryId: payload.categoryId,
      }),
    });
    return post;
  }

  async delete(postId, currentUser) {
    const post = await this._getOwnedPost(postId, currentUser, {
      allowAdmin: true,
    });
    await post.destroy();
    return true;
  }

  async _getPostOr404(id, options = {}) {
    const post = await Post.findByPk(id, options);
    if (!post) {
      throw new AppError('Post not found', 404);
    }
    return post;
  }

  async _getOwnedPost(postId, currentUser, { allowAdmin }) {
    const post = await this._getPostOr404(postId);
    const isOwner = post.userId === currentUser.id;
    const isAdmin = allowAdmin && currentUser.role === 'admin';

    if (!isOwner && !isAdmin) {
      throw new AppError(
        'You are not allowed to modify this post',
        403,
        'Forbidden: not the owner'
      );
    }

    return post;
  }
}

module.exports = new PostService();
module.exports.normalizeHashtag = normalizeHashtag;
