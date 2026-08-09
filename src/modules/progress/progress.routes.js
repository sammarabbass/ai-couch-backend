const router = require('express').Router();
const controller = require('./progress.controller');
const authenticate = require('../../middlewares/authenticate');

router.use(authenticate);

router.post('/', controller.upsertProgress);
router.get('/', controller.getMyProgress);
router.get('/summary', controller.getMySummary);

module.exports = router;
