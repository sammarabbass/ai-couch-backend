const router = require('express').Router();
const controller = require('./logs.controller');
const authenticate = require('../../middlewares/authenticate');
const authorize = require('../../middlewares/authorize');

router.use(authenticate, authorize('admin'));

router.get('/system', controller.getSystemLogs);
router.get('/ai-usage', controller.getAiUsageLogs);

module.exports = router;
