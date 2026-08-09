const router = require('express').Router();
const controller = require('./user.controller');
const authenticate = require('../../middlewares/authenticate');
const authorize = require('../../middlewares/authorize');

router.use(authenticate);

router.patch('/me', controller.updateMyProfile);

router.get('/', authorize('admin'), controller.listUsers);
router.get('/:id', authorize('admin'), controller.getUser);
router.patch('/:id/role', authorize('admin'), controller.updateUserRole);
router.patch('/:id/status', authorize('admin'), controller.setActiveStatus);
router.delete('/:id', authorize('admin'), controller.deleteUser);

module.exports = router;
