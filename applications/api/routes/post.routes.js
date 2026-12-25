const { Router } = require('express');
const postController = require('../controllers/PostController');
const authenticate = require('../middlewares/authenticate');
const optionalAuth = require('../middlewares/optionalAuth');
const { handleFileUpload } = require('../middlewares/upload');

const router = Router();

router.get('/', optionalAuth, postController.getAll);
router.get('/:id', optionalAuth, postController.getById);
router.post('/', authenticate, handleFileUpload('image'), postController.create);
router.put('/:id', authenticate, handleFileUpload('image'), postController.update);
router.delete('/:id', authenticate, postController.delete);

module.exports = router;
