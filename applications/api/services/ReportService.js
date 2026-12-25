const { Report, Post, Comment, Story, User, Profile } = require('../models');
const AppError = require('../utils/AppError');

const ALLOWED_TARGET_TYPES = ['post', 'comment', 'story', 'user'];
const ALLOWED_REASONS = ['spam', 'inappropriate', 'harassment', 'copyright', 'other'];

function parsePositiveId(rawId, label = 'target ID') {
  const str = String(rawId ?? '').trim();
  if (!/^[1-9]\d*$/.test(str)) {
    throw new AppError(`Invalid ${label} provided`, 400);
  }
  return parseInt(str, 10);
}

class ReportService {
  async _ensureTargetExists(targetType, targetId) {
    if (targetType === 'post') {
      const post = await Post.findByPk(targetId);
      if (!post) throw new AppError('Reported post not found', 404);
      return post;
    }
    if (targetType === 'comment') {
      const comment = await Comment.findByPk(targetId);
      if (!comment) throw new AppError('Reported comment not found', 404);
      return comment;
    }
    if (targetType === 'story') {
      const story = await Story.findByPk(targetId);
      if (!story) throw new AppError('Reported story not found', 404);
      return story;
    }
    if (targetType === 'user') {
      const user = await User.findByPk(targetId);
      if (!user) throw new AppError('Reported user not found', 404);
      return user;
    }
    throw new AppError('Invalid report targetType', 400);
  }

  async createReport(currentUser, { targetType, targetId, reason, description = null }) {
    const cleanType = String(targetType || '').trim().toLowerCase();
    const cleanReason = String(reason || '').trim().toLowerCase();

    if (!ALLOWED_TARGET_TYPES.includes(cleanType)) {
      throw new AppError(
        `Invalid targetType. Allowed values: ${ALLOWED_TARGET_TYPES.join(', ')}`,
        400
      );
    }

    if (!ALLOWED_REASONS.includes(cleanReason)) {
      throw new AppError(
        `Invalid reason. Allowed values: ${ALLOWED_REASONS.join(', ')}`,
        400
      );
    }

    const parsedTargetId = parsePositiveId(targetId, 'target ID');

    if (cleanType === 'user' && Number(currentUser.id) === parsedTargetId) {
      throw new AppError('You cannot report your own account', 400);
    }

    await this._ensureTargetExists(cleanType, parsedTargetId);

    const existingOpen = await Report.findOne({
      where: {
        reporterId: currentUser.id,
        targetType: cleanType,
        targetId: parsedTargetId,
        status: 'open',
      },
    });

    if (existingOpen) {
      throw new AppError(
        'You already have an open report for this item',
        409,
        'Laporan kamu untuk konten/akun ini masih dalam antrean peninjauan'
      );
    }

    const cleanDescription = description ? String(description).trim().slice(0, 500) : null;

    const created = await Report.create({
      reporterId: currentUser.id,
      targetType: cleanType,
      targetId: parsedTargetId,
      reason: cleanReason,
      description: cleanDescription,
      status: 'open',
    });

    return Report.findByPk(created.id, {
      include: [
        {
          model: User,
          as: 'reporter',
          attributes: ['id', 'username'],
          include: [{ model: Profile, attributes: ['id', 'fullName', 'avatarUrl'] }],
        },
      ],
    });
  }
}

module.exports = new ReportService();
module.exports.ALLOWED_TARGET_TYPES = ALLOWED_TARGET_TYPES;
module.exports.ALLOWED_REASONS = ALLOWED_REASONS;
