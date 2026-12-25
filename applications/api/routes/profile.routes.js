const { Router } = require('express');
const profileController = require('../controllers/ProfileController');
const authenticate = require('../middlewares/authenticate');
const { handleFileUpload } = require('../middlewares/upload');

const router = Router();

router.get('/', authenticate, profileController.getMyProfile);
router.put('/', authenticate, handleFileUpload('avatar'), profileController.updateMyProfile);
router.put('/password', authenticate, profileController.changePassword);

module.exports = router;
