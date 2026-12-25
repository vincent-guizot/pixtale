const { Router } = require('express');
const reportController = require('../controllers/ReportController');
const authenticate = require('../middlewares/authenticate');

const router = Router();

router.post('/', authenticate, reportController.create);

module.exports = router;
