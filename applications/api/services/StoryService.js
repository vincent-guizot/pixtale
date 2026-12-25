const { Op } = require('sequelize');
const db = require('../models');
const { Story, StoryView, User, Profile } = db;
const AppError = require('../utils/AppError');

const STORY_TTL_MS = 24 * 60 * 60 * 1000;

function parsePositiveId(rawId, label = 'story ID') {
  const str = String(rawId ?? '').trim();
  if (!/^[1-9]\d*$/.test(str)) {
    throw new AppError(`Invalid ${label} provided`, 400);
  }
  return parseInt(str, 10);
}

class StoryService {
  async getActiveStoriesFeed(currentUser) {
    const currentUserId = currentUser ? Number(currentUser.id) : null;
    const now = new Date();

    const activeStories = await Story.findAll({
      where: {
        expiresAt: { [Op.gt]: now },
      },
      include: [
        {
          model: User,
          attributes: ['id', 'username'],
          include: [{ model: Profile, attributes: ['id', 'fullName', 'avatarUrl'] }],
        },
        {
          model: StoryView,
          attributes: ['viewerId', 'viewedAt'],
        },
      ],
      order: [['createdAt', 'ASC']],
    });

    const groupsByUser = new Map();

    for (const row of activeStories) {
      const plain = typeof row.toJSON === 'function' ? row.toJSON() : row;
      const views = Array.isArray(plain.StoryViews) ? plain.StoryViews : [];
      const isViewed = currentUserId
        ? plain.userId === currentUserId || views.some((v) => Number(v.viewerId) === currentUserId)
        : false;

      const storyItem = {
        id: plain.id,
        userId: plain.userId,
        imageUrl: plain.imageUrl,
        createdAt: plain.createdAt,
        expiresAt: plain.expiresAt,
        isViewed,
        viewsCount: views.length,
      };

      let group = groupsByUser.get(plain.userId);
      if (!group) {
        group = {
          user: plain.User || { id: plain.userId, username: `user-${plain.userId}`, Profile: null },
          hasUnviewed: false,
          latestAt: plain.createdAt,
          stories: [],
        };
        groupsByUser.set(plain.userId, group);
      }

      if (!isViewed) {
        group.hasUnviewed = true;
      }
      if (new Date(plain.createdAt) > new Date(group.latestAt)) {
        group.latestAt = plain.createdAt;
      }
      group.stories.push(storyItem);
    }

    const groups = Array.from(groupsByUser.values());
    groups.sort((a, b) => {
      const aOwn = currentUserId && Number(a.user.id) === currentUserId ? 1 : 0;
      const bOwn = currentUserId && Number(b.user.id) === currentUserId ? 1 : 0;
      if (aOwn !== bOwn) return bOwn - aOwn;
      if (a.hasUnviewed !== b.hasUnviewed) return a.hasUnviewed ? -1 : 1;
      return new Date(b.latestAt) - new Date(a.latestAt);
    });

    return groups;
  }

  async createStory(currentUser, { imageUrl }) {
    const cleanUrl = String(imageUrl || '').trim();
    if (!cleanUrl) {
      throw new AppError('Story image is required', 400);
    }

    const expiresAt = new Date(Date.now() + STORY_TTL_MS);
    const created = await Story.create({
      userId: currentUser.id,
      imageUrl: cleanUrl,
      expiresAt,
    });

    const reloaded = await Story.findByPk(created.id, {
      include: [
        {
          model: User,
          attributes: ['id', 'username'],
          include: [{ model: Profile, attributes: ['id', 'fullName', 'avatarUrl'] }],
        },
      ],
    });

    return reloaded || created;
  }

  async markViewed(currentUser, rawStoryId) {
    const storyId = parsePositiveId(rawStoryId, 'story ID');
    const story = await Story.findByPk(storyId);

    if (!story || new Date(story.expiresAt) <= new Date()) {
      throw new AppError('Story not found or already expired', 404);
    }

    await StoryView.findOrCreate({
      where: {
        storyId: story.id,
        viewerId: currentUser.id,
      },
      defaults: {
        viewedAt: new Date(),
      },
    });

    return {
      storyId: story.id,
      isViewed: true,
    };
  }

  async deleteStory(currentUser, rawStoryId) {
    const storyId = parsePositiveId(rawStoryId, 'story ID');
    const story = await Story.findByPk(storyId);

    if (!story) {
      throw new AppError('Story not found', 404);
    }

    const isOwner = Number(story.userId) === Number(currentUser.id);
    const isAdmin = currentUser.role === 'admin';
    if (!isOwner && !isAdmin) {
      throw new AppError('You are not allowed to delete this story', 403);
    }

    await story.destroy();
    return true;
  }
}

module.exports = new StoryService();
