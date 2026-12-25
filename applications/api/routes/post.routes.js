const { Router } = require('express');
const postController = require('../controllers/PostController');
const authenticate = require('../middlewares/authenticate');
const { handleFileUpload } = require('../middlewares/upload');

const router = Router();

router.get('/', authenticate, postController.getAll);
router.get('/:id', authenticate, postController.getById);
router.post('/', authenticate, handleFileUpload('image'), postController.create);
router.put('/:id', authenticate, handleFileUpload('image'), postController.update);
router.delete('/:id', authenticate, postController.delete);

module.exports = router;
