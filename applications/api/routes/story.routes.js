const { Router } = require('express');
const storyController = require('../controllers/StoryController');
const authenticate = require('../middlewares/authenticate');
const { handleFileUpload } = require('../middlewares/upload');

const router = Router();

router.get('/', authenticate, storyController.getAll);
router.post('/', authenticate, handleFileUpload('image'), storyController.create);
router.post('/:id/view', authenticate, storyController.markViewed);
router.delete('/:id', authenticate, storyController.delete);

module.exports = router;
