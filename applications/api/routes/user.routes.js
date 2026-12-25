const { Router } = require('express');
const userController = require('../controllers/UserController');
const authenticate = require('../middlewares/authenticate');

const router = Router();

// Urutan penting: route statis sebelum /:username
router.get('/', authenticate, userController.search);
router.get('/suggestions', authenticate, userController.getSuggestions);
router.post('/:id/follow', authenticate, userController.toggleFollow);
router.get('/:id/followers', authenticate, userController.getFollowers);
router.get('/:id/following', authenticate, userController.getFollowing);
router.get('/:username', authenticate, userController.getByUsername);

module.exports = router;
