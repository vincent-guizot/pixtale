const { Router } = require('express');
const adminController = require('../controllers/AdminController');
const authenticate = require('../middlewares/authenticate');
const authorizeAdmin = require('../middlewares/authorizeAdmin');

const router = Router();

router.use(authenticate, authorizeAdmin);

router.get('/overview', adminController.getOverview);
router.get('/users', adminController.listUsers);
router.patch('/users/:id/role', adminController.updateUserRole);
router.patch('/users/:id/suspend', adminController.suspendUser);
router.patch('/users/:id/unsuspend', adminController.unsuspendUser);
router.delete('/users/:id', adminController.deleteUser);
router.get('/posts', adminController.listPosts);
router.delete('/posts/:id', adminController.deletePost);
router.get('/stories', adminController.listStories);
router.delete('/stories/:id', adminController.deleteStory);
router.get('/comments', adminController.listComments);
router.delete('/comments/:id', adminController.deleteComment);
router.get('/reports', adminController.listReports);
router.patch('/reports/:id', adminController.resolveReport);

module.exports = router;
