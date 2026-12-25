const { Op } = require('sequelize');
const { Notification, User, Post } = require('../models');
const AppError = require('../utils/AppError');

const MENTION_REGEX = /(?:^|[^a-zA-Z0-9_])@([a-zA-Z0-9_]{2,50})/g;

function extractMentions(text) {
  if (!text) return [];
  const found = new Set();
  const str = String(text);
  let match;
  MENTION_REGEX.lastIndex = 0;
  while ((match = MENTION_REGEX.exec(str)) !== null) {
    found.add(match[1].toLowerCase());
  }
  return Array.from(found);
}

class NotificationService {
  async _getActorName(actor) {
    if (!actor || !actor.id) return 'Someone';
    const actorUser = await User.findByPk(actor.id, { attributes: ['id', 'username'] });
    return actorUser ? actorUser.username : 'Someone';
  }

  /**
   * Dipanggil secara internal oleh LikeService/CommentService.
   * Tidak membuat notifikasi kalau actor === recipient (like/comment post sendiri).
   */
  async notify({ type, actor, post }) {
    if (!post || post.userId === actor.id) return null;

    const actorName = await this._getActorName(actor);
    const message =
      type === 'like'
        ? `${actorName} menyukai post kamu`
        : `${actorName} mengomentari post kamu`;

    return Notification.create({
      type,
      message,
      recipientId: post.userId,
      actorId: actor.id,
      postId: post.id,
    });
  }

  async notifyReply({ actor, post, recipientId }) {
    if (!recipientId || Number(recipientId) === Number(actor.id)) return null;

    const actorName = await this._getActorName(actor);
    return Notification.create({
      type: 'reply',
      message: `${actorName} membalas komentar kamu`,
      recipientId,
      actorId: actor.id,
      postId: post ? post.id : null,
    });
  }

  async notifyMentions({ text, actor, post, context = 'komentar', excludeUserIds = [] }) {
    const usernames = extractMentions(text);
    if (usernames.length === 0) return [];

    const excluded = new Set([Number(actor.id), ...excludeUserIds.map((id) => Number(id))]);
    const matchedUsers = await User.findAll({
      where: {
        [Op.or]: usernames.map((uname) => ({ username: { [Op.iLike]: uname } })),
      },
      attributes: ['id', 'username'],
    });

    const recipients = matchedUsers.filter((u) => !excluded.has(Number(u.id)));
    if (recipients.length === 0) return [];

    const actorName = await this._getActorName(actor);
    const rows = recipients.map((recipient) => ({
      type: 'mention',
      message: `${actorName} menyebut kamu di sebuah ${context}`,
      recipientId: recipient.id,
      actorId: actor.id,
      postId: post ? post.id : null,
    }));

    return Notification.bulkCreate(rows);
  }

  async findAllForUser(userId) {
    return Notification.findAll({
      where: { recipientId: userId },
      include: [
        { model: User, as: 'actor', attributes: ['id', 'username'], required: false },
        { model: Post, attributes: ['id', 'caption'], required: false },
      ],
      order: [['createdAt', 'DESC']],
    });
  }

  async markAsRead(notificationId, currentUser) {
    const notification = await Notification.findByPk(notificationId);
    if (!notification) {
      throw new AppError('Notification not found', 404);
    }
    if (notification.recipientId !== currentUser.id) {
      throw new AppError('You are not allowed to access this notification', 403);
    }
    await notification.update({ isRead: true });
    return notification;
  }

  async markAllAsRead(currentUser) {
    await Notification.update(
      { isRead: true },
      { where: { recipientId: currentUser.id, isRead: false } }
    );
    return true;
  }
}

module.exports = new NotificationService();
module.exports.extractMentions = extractMentions;
