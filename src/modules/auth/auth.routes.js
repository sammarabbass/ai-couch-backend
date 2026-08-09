const router = require('express').Router();
const controller = require('./auth.controller');
const { registerRules, loginRules } = require('./auth.validation');
const validate = require('../../middlewares/validate');
const authenticate = require('../../middlewares/authenticate');

router.post('/register', registerRules, validate, controller.register);
router.post('/login', loginRules, validate, controller.login);
router.post('/refresh', controller.refresh);
router.post('/logout', authenticate, controller.logout);
router.get('/me', authenticate, controller.me);

module.exports = router;
