const router = require('express').Router();
const authenticate = require('../../middlewares/authenticate');
const authorize = require('../../middlewares/authorize');
const dashboardController = require('./dashboard.controller');

router.use(authenticate, authorize('admin'));

router.get('/dashboard/overview', dashboardController.getOverview);

module.exports = router;
