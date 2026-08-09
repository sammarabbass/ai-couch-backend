const router = require('express').Router();
const controller = require('./image.controller');
const authenticate = require('../../middlewares/authenticate');
const authorize = require('../../middlewares/authorize');
const imageUpload = require('../../config/multer');

router.use(authenticate);

router.post('/', imageUpload.single('image'), controller.uploadImage);
router.get('/', controller.listImages);

module.exports = router;
