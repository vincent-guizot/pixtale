const { Comment, Post, User, Profile } = require('../models');
const AppError = require('../utils/AppError');
const notificationService = require('./NotificationService');

class CommentService {
  async create(currentUser, { postId, message, parentId = null }) {
    const cleanMessage = String(message || '').trim();
    if (!cleanMessage) {
      throw new AppError('Comment message is required', 400);
    }

    const post = await Post.findByPk(postId);
    if (!post) {
      throw new AppError('Post not found', 404, 'postId does not exist');
    }

    let effectiveParentId = null;
    let repliedTargetUserId = null;

    if (parentId !== undefined && parentId !== null && parentId !== '') {
      const parsedParentId = parseInt(parentId, 10);
      if (!Number.isInteger(parsedParentId) || parsedParentId <= 0) {
        throw new AppError('Invalid parent comment ID', 400);
      }

      const parentComment = await Comment.findByPk(parsedParentId);
      if (!parentComment) {
        throw new AppError('Parent comment not found', 404);
      }
      if (Number(parentComment.postId) !== Number(post.id)) {
        throw new AppError('Parent comment does not belong to this post', 400);
      }

      // Reply 1-level ala Instagram: balasan atas balasan diratakan ke komentar induk
      effectiveParentId = parentComment.parentId ? parentComment.parentId : parentComment.id;
      repliedTargetUserId = parentComment.userId;
    }

    const comment = await Comment.create({
      message: cleanMessage,
      postId: post.id,
      userId: currentUser.id,
      parentId: effectiveParentId,
    });

    const notifiedUserIds = [];

    if (repliedTargetUserId) {
      await notificationService.notifyReply({
        actor: currentUser,
        post,
        recipientId: repliedTargetUserId,
      });
      notifiedUserIds.push(repliedTargetUserId);

      // Beri tahu juga pemilik post bila berbeda dari penulis komentar induk & pengirim balasan
      if (Number(post.userId) !== Number(repliedTargetUserId)) {
        await notificationService.notify({ type: 'comment', actor: currentUser, post });
        notifiedUserIds.push(post.userId);
      }
    } else {
      await notificationService.notify({ type: 'comment', actor: currentUser, post });
      notifiedUserIds.push(post.userId);
    }

    await notificationService.notifyMentions({
      text: cleanMessage,
      actor: currentUser,
      post,
      context: 'komentar',
      excludeUserIds: notifiedUserIds,
    });

    return Comment.findByPk(comment.id, {
      include: [
        {
          model: User,
          attributes: ['id', 'username'],
          include: [{ model: Profile, attributes: ['id', 'fullName', 'avatarUrl'] }],
        },
      ],
    });
  }

  async delete(commentId, currentUser) {
    const comment = await Comment.findByPk(commentId);
    if (!comment) {
      throw new AppError('Comment not found', 404);
    }

    if (comment.userId !== currentUser.id && currentUser.role !== 'admin') {
      throw new AppError('You are not allowed to delete this comment', 403, 'Forbidden: not the owner');
    }

    await comment.destroy();
    return true;
  }
}

module.exports = new CommentService();
