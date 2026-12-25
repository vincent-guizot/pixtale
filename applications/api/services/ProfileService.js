const bcrypt = require('bcryptjs');
const { Profile, User } = require('../models');
const AppError = require('../utils/AppError');

const SALT_ROUNDS = 10;

class ProfileService {
  async findByUserId(userId) {
    const profile = await Profile.findOne({
      where: { userId },
      include: [{ model: User, attributes: ['id', 'username', 'email', 'role'] }],
    });

    if (!profile) {
      throw new AppError('Profile not found', 404);
    }

    return profile;
  }

  async updateOwnProfile(currentUser, { fullName, bio, avatarUrl }) {
    const [profile] = await Profile.findOrCreate({
      where: { userId: currentUser.id },
      defaults: { userId: currentUser.id },
    });

    await profile.update({
      ...(fullName !== undefined && { fullName }),
      ...(bio !== undefined && { bio }),
      ...(avatarUrl !== undefined && { avatarUrl }),
    });

    return this.findByUserId(currentUser.id);
  }

  async changePassword(currentUser, { currentPassword, newPassword }) {
    if (!currentPassword || !newPassword) {
      throw new AppError('Current password and new password are required', 400);
    }

    if (String(newPassword).length < 6) {
      throw new AppError('New password must be at least 6 characters', 400);
    }

    const user = await User.findByPk(currentUser.id);
    if (!user) {
      throw new AppError('User not found', 404);
    }

    const isMatch = await bcrypt.compare(String(currentPassword), user.password);
    if (!isMatch) {
      throw new AppError('Current password is incorrect', 400);
    }

    const hashedPassword = await bcrypt.hash(String(newPassword), SALT_ROUNDS);
    await user.update({ password: hashedPassword });

    return { updated: true };
  }
}

module.exports = new ProfileService();
