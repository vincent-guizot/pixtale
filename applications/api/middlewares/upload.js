const multer = require('multer');
const path = require('path');
const fs = require('fs');
const AppError = require('../utils/AppError');

// Pastikan direktori files selalu ada
const uploadDir = path.join(__dirname, '../files');
if (!fs.existsSync(uploadDir)) {
  fs.mkdirSync(uploadDir, { recursive: true });
}

const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, uploadDir);
  },
  filename: (req, file, cb) => {
    const ext = path.extname(file.originalname).toLowerCase();
    const uniqueSuffix = `${Date.now()}-${Math.round(Math.random() * 1e9)}`;
    cb(null, `${uniqueSuffix}${ext}`);
  },
});

const fileFilter = (req, file, cb) => {
  const allowedMimes = ['image/jpeg', 'image/jpg', 'image/png', 'image/webp', 'image/gif'];
  const allowedExts = /\.(jpe?g|png|webp|gif)$/i;

  if (allowedMimes.includes(file.mimetype) && allowedExts.test(path.extname(file.originalname))) {
    cb(null, true);
  } else {
    cb(new AppError('Only image files (jpg, jpeg, png, webp, gif) are allowed', 400), false);
  }
};

const upload = multer({
  storage,
  fileFilter,
  limits: {
    fileSize: 5 * 1024 * 1024, // 5 MB max
  },
});

/**
 * Middleware fleksibel: Menangani file upload dari multipart/form-data
 * secara otomatis jika ada file, atau langsung lanjut (next) jika request berupa JSON.
 */
const handleFileUpload = (fieldName = 'image') => {
  return (req, res, next) => {
    const contentType = req.headers['content-type'] || '';
    if (!contentType.includes('multipart/form-data')) {
      return next();
    }

    upload.any()(req, res, (err) => {
      if (err) {
        if (err.code === 'LIMIT_FILE_SIZE') {
          return next(new AppError('File size exceeds the 5MB limit', 400));
        }
        return next(err);
      }

      if (req.files && req.files.length > 0) {
        req.file = req.files.find((f) => f.fieldname === fieldName) || req.files[0];
      }

      next();
    });
  };
};

module.exports = upload;
module.exports.handleFileUpload = handleFileUpload;
