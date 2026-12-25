const storyService = require('../services/StoryService');
const ApiResponse = require('../utils/ApiResponse');
const { resolveUploadedMedia } = require('../utils/mediaStorage');

class StoryController {
  getAll = async (req, res, next) => {
    try {
      const groups = await storyService.getActiveStoriesFeed(req.user);
      return ApiResponse.success(res, {
        message: 'Active stories fetched successfully',
        data: groups,
      });
    } catch (err) {
      next(err);
    }
  };

  create = async (req, res, next) => {
    try {
      let { imageUrl } = req.body;
      if (req.file) {
        const uploaded = await resolveUploadedMedia(req.file, { folder: 'pixtale/stories' });
        imageUrl = uploaded.url;
      }

      const story = await storyService.createStory(req.user, { imageUrl });
      return ApiResponse.success(res, {
        message: 'Story created successfully',
        data: story,
        statusCode: 201,
      });
    } catch (err) {
      next(err);
    }
  };

  markViewed = async (req, res, next) => {
    try {
      const result = await storyService.markViewed(req.user, req.params.id);
      return ApiResponse.success(res, {
        message: 'Story marked as viewed',
        data: result,
      });
    } catch (err) {
      next(err);
    }
  };

  delete = async (req, res, next) => {
    try {
      await storyService.deleteStory(req.user, req.params.id);
      return ApiResponse.success(res, {
        message: 'Story deleted successfully',
        data: null,
      });
    } catch (err) {
      next(err);
    }
  };
}

module.exports = new StoryController();
