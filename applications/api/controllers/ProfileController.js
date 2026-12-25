const profileService = require('../services/ProfileService');
const ApiResponse = require('../utils/ApiResponse');
const { resolveUploadedMedia } = require('../utils/mediaStorage');

class ProfileController {
  getMyProfile = async (req, res, next) => {
    try {
      const profile = await profileService.findByUserId(req.user.id);
      return ApiResponse.success(res, { message: 'Profile fetched successfully', data: profile });
    } catch (err) {
      next(err);
    }
  };

  updateMyProfile = async (req, res, next) => {
    try {
      let { fullName, bio, avatarUrl } = req.body;

      if (req.file) {
        const uploaded = await resolveUploadedMedia(req.file, { folder: 'pixtale/avatars' });
        avatarUrl = uploaded.url;
      }

      const profile = await profileService.updateOwnProfile(req.user, { fullName, bio, avatarUrl });
      return ApiResponse.success(res, { message: 'Profile updated successfully', data: profile });
    } catch (err) {
      next(err);
    }
  };

  changePassword = async (req, res, next) => {
    try {
      const { currentPassword, newPassword } = req.body;
      const result = await profileService.changePassword(req.user, { currentPassword, newPassword });
      return ApiResponse.success(res, { message: 'Password updated successfully', data: result });
    } catch (err) {
      next(err);
    }
  };
}

module.exports = new ProfileController();
