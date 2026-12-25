const { Op } = require('sequelize');
const db = require('../models');
const { Post, PostMedia, User, Profile, Category, Comment, sequelize } = db;
const AppError = require('../utils/AppError');
const { MAX_LIMIT } = require('../constants');
const notificationService = require('./NotificationService');
const {
  likesCountAttribute,
  getIsLikedAttribute,
  getIsBookmarkedAttribute,
} = require('../utils/postAttributes');

const MAX_POST_MEDIA = 5;

function normalizeHashtag(rawTag) {
  return String(rawTag || '')
    .trim()
    .replace(/^#+/, '')
    .replace(/[^a-zA-Z0-9_]/g, '');
}

function normalizeMediaUrls(rawMediaUrls, fallbackImageUrl) {
  let list = [];
  if (Array.isArray(rawMediaUrls)) {
    list = rawMediaUrls;
  } else if (typeof rawMediaUrls === 'string' && rawMediaUrls.trim()) {
    const trimmed = rawMediaUrls.trim();
    if (trimmed.startsWith('[')) {
      try {
        const parsed = JSON.parse(trimmed);
        if (Array.isArray(parsed)) list = parsed;
      } catch {
        list = [trimmed];
      }
    } else {
      list = [trimmed];
    }
  }

  const cleaned = list
    .map((item) => (typeof item === 'string' ? item.trim() : String(item?.imageUrl || '').trim()))
    .filter(Boolean);

  if (cleaned.length === 0 && fallbackImageUrl && String(fallbackImageUrl).trim()) {
    cleaned.push(String(fallbackImageUrl).trim());
  }

  if (cleaned.length > MAX_POST_MEDIA) {
    throw new AppError(`Maximum ${MAX_POST_MEDIA} photos allowed per post`, 400);
  }

  return cleaned;
}

class PostService {
  _mediaInclude() {
    if (!PostMedia) return [];
    return [
      {
        model: PostMedia,
        as: 'media',
        attributes: ['id', 'imageUrl', 'sortOrder'],
        separate: true,
        order: [
          ['sortOrder', 'ASC'],
          ['id', 'ASC'],
        ],
      },
    ];
  }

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
      ...this._mediaInclude(),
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
        ...this._mediaInclude(),
        {
          model: Comment,
          separate: true,
          order: [
            ['createdAt', 'ASC'],
            ['id', 'ASC'],
          ],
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

  async create(currentUser, { caption, imageUrl, mediaUrls, categoryId }) {
    const category = await Category.findByPk(categoryId);
    if (!category) {
      throw new AppError('Category not found', 404, 'categoryId does not exist');
    }

    const resolvedMedia = normalizeMediaUrls(mediaUrls, imageUrl);
    const coverImageUrl = resolvedMedia[0] || null;

    const created = await sequelize.transaction(async (t) => {
      const post = await Post.create(
        {
          caption,
          imageUrl: coverImageUrl,
          categoryId,
          userId: currentUser.id,
        },
        { transaction: t }
      );

      if (PostMedia && resolvedMedia.length > 0) {
        await PostMedia.bulkCreate(
          resolvedMedia.map((url, idx) => ({
            postId: post.id,
            imageUrl: url,
            sortOrder: idx,
          })),
          { transaction: t }
        );
      }

      return post;
    });

    if (caption) {
      await notificationService.notifyMentions({
        text: caption,
        actor: currentUser,
        post: created,
        context: 'postingan',
      });
    }

    return Post.findByPk(created.id, {
      include: [
        { model: Category, attributes: ['id', 'name'] },
        ...this._mediaInclude(),
      ],
    });
  }

  async update(postId, currentUser, payload) {
    const post = await this._getOwnedPost(postId, currentUser, {
      allowAdmin: false,
    });

    const hasMediaUpdate = payload.mediaUrls !== undefined || payload.imageUrl !== undefined;
    const resolvedMedia = hasMediaUpdate
      ? normalizeMediaUrls(payload.mediaUrls, payload.imageUrl)
      : null;

    await sequelize.transaction(async (t) => {
      await post.update(
        {
          ...(payload.caption !== undefined && { caption: payload.caption }),
          ...(resolvedMedia !== null && { imageUrl: resolvedMedia[0] || post.imageUrl }),
          ...(payload.categoryId !== undefined && {
            categoryId: payload.categoryId,
          }),
        },
        { transaction: t }
      );

      if (PostMedia && resolvedMedia !== null && resolvedMedia.length > 0) {
        await PostMedia.destroy({ where: { postId: post.id }, transaction: t });
        await PostMedia.bulkCreate(
          resolvedMedia.map((url, idx) => ({
            postId: post.id,
            imageUrl: url,
            sortOrder: idx,
          })),
          { transaction: t }
        );
      }
    });

    return Post.findByPk(post.id, {
      include: [
        { model: Category, attributes: ['id', 'name'] },
        ...this._mediaInclude(),
      ],
    });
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
module.exports.normalizeMediaUrls = normalizeMediaUrls;
module.exports.MAX_POST_MEDIA = MAX_POST_MEDIA;
