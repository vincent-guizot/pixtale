const { Router } = require('express');
const categoryController = require('../controllers/CategoryController');
const authenticate = require('../middlewares/authenticate');
const authorizeAdmin = require('../middlewares/authorizeAdmin');

const router = Router();

router.get('/', authenticate, categoryController.getAll);
router.post('/', authenticate, authorizeAdmin, categoryController.create);
router.put('/:id', authenticate, authorizeAdmin, categoryController.update);
router.delete('/:id', authenticate, authorizeAdmin, categoryController.delete);

module.exports = router;
