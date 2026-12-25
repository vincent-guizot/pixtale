const { Router } = require('express');
const upload = require('../middlewares/upload');
const authenticate = require('../middlewares/authenticate');
const ApiResponse = require('../utils/ApiResponse');
const AppError = require('../utils/AppError');
const { resolveUploadedMedia } = require('../utils/mediaStorage');

const router = Router();

router.post('/', authenticate, (req, res, next) => {
  upload.single('image')(req, res, async (err) => {
    if (err) {
      if (err.code === 'LIMIT_FILE_SIZE') {
        return next(new AppError('File size exceeds the 5MB limit', 400));
      }
      return next(err);
    }

    if (!req.file) {
      return ApiResponse.error(res, {
        message: 'Validation error',
        details: 'No image file uploaded',
        statusCode: 400,
      });
    }

    try {
      const uploaded = await resolveUploadedMedia(req.file, { folder: 'pixtale/uploads' });
      return ApiResponse.success(res, {
        message: 'File uploaded successfully',
        data: {
          fileUrl: uploaded.url,
          provider: uploaded.provider,
          filename: uploaded.filename,
          mimetype: uploaded.mimetype,
          size: uploaded.size,
        },
        statusCode: 201,
      });
    } catch (uploadErr) {
      return next(uploadErr);
    }
  });
});

module.exports = router;
