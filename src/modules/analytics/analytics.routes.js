const router = require('express').Router();
const controller = require('./analytics.controller');
const authenticate = require('../../middlewares/authenticate');
const authorize = require('../../middlewares/authorize');

router.post('/track', authenticate, controller.trackEvent);
router.get('/events', authenticate, authorize('admin'), controller.getEventCounts);
router.get('/dau', authenticate, authorize('admin'), controller.getDailyActiveUsers);

module.exports = router;
