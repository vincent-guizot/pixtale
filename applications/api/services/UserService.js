const { Op } = require('sequelize');
const { User, Profile, Post, Follow } = require('../models');
const AppError = require('../utils/AppError');
const { DEFAULT_PAGE, DEFAULT_LIMIT, MAX_LIMIT } = require('../constants');

class UserService {
  async searchUsers({ search = '', currentUserId = null, page = DEFAULT_PAGE, limit = DEFAULT_LIMIT } = {}) {
    const cleanQuery = String(search || '').trim();
    const safePage = Math.max(1, parseInt(page, 10) || DEFAULT_PAGE);
    const safeLimit = Math.min(MAX_LIMIT, Math.max(1, parseInt(limit, 10) || DEFAULT_LIMIT));
    const offset = (safePage - 1) * safeLimit;

    const where = cleanQuery
      ? {
          [Op.or]: [
            { username: { [Op.iLike]: `%${cleanQuery}%` } },
            { '$Profile.fullName$': { [Op.iLike]: `%${cleanQuery}%` } },
          ],
        }
      : {};

    const { count, rows } = await User.findAndCountAll({
      where,
      attributes: ['id', 'username', 'role', 'createdAt'],
      include: [
        {
          model: Profile,
          attributes: ['id', 'fullName', 'bio', 'avatarUrl'],
          required: false,
        },
      ],
      order: [['username', 'ASC']],
      limit: safeLimit,
      offset,
      subQuery: false,
      distinct: true,
    });

    let followingSet = new Set();
    if (currentUserId && rows.length > 0) {
      const cleanCurrentId = parseInt(currentUserId, 10);
      const targetIds = rows.map((u) => u.id);
      const follows = await Follow.findAll({
        where: {
          followerId: cleanCurrentId,
          followingId: { [Op.in]: targetIds },
        },
        attributes: ['followingId'],
      });
      followingSet = new Set(follows.map((f) => Number(f.followingId)));
    }

    const users = rows.map((row) => {
      const plain = typeof row.toJSON === 'function' ? row.toJSON() : row;
      return {
        ...plain,
        isFollowing: followingSet.has(Number(plain.id)),
      };
    });

    return {
      users,
      pagination: {
        page: safePage,
        limit: safeLimit,
        total: count,
      },
    };
  }

  async findByUsername(username, currentUserId = null) {
    if (!username || !username.trim()) {
      throw new AppError('Username is required', 400);
    }

    const cleanUsername = username.trim();
    const user = await User.findOne({
      where: {
        username: cleanUsername,
      },
      attributes: ['id', 'username', 'role', 'createdAt'],
      include: [
        {
          model: Profile,
          attributes: ['id', 'fullName', 'bio', 'avatarUrl'],
        },
      ],
    });

    if (!user) {
      throw new AppError('User not found', 404);
    }

    const postsCount = await Post.count({
      where: {
        userId: user.id,
      },
    });

    const followersCount = await Follow.count({
      where: {
        followingId: user.id,
      },
    });

    const followingCount = await Follow.count({
      where: {
        followerId: user.id,
      },
    });

    let isFollowing = false;
    if (currentUserId) {
      const cleanCurrentUserId = parseInt(currentUserId, 10);
      const followRecord = await Follow.findOne({
        where: {
          followerId: cleanCurrentUserId,
          followingId: user.id,
        },
      });
      isFollowing = Boolean(followRecord);
    }

    return {
      id: user.id,
      username: user.username,
      role: user.role,
      createdAt: user.createdAt,
      Profile: user.Profile,
      postsCount,
      followersCount,
      followingCount,
      isFollowing,
    };
  }
}

module.exports = new UserService();
