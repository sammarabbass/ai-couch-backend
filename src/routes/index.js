const router = require('express').Router();

router.use('/auth', require('../modules/auth/auth.routes'));
router.use('/users', require('../modules/users/user.routes'));
router.use('/admin', require('../modules/admin/admin.routes'));
router.use('/chatbot', require('../modules/chatbot/chatbot.routes'));
router.use('/rag', require('../modules/rag/rag.routes'));
router.use('/images', require('../modules/images/image.routes'));
router.use('/progress', require('../modules/progress/progress.routes'));
router.use('/analytics', require('../modules/analytics/analytics.routes'));
router.use('/logs', require('../modules/logs/logs.routes'));

module.exports = router;
