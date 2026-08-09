const router = require('express').Router();
const controller = require('./rag.controller');
const authenticate = require('../../middlewares/authenticate');
const authorize = require('../../middlewares/authorize');

router.use(authenticate);

router.post('/documents', authorize('admin'), controller.uploadDocument);
router.get('/documents', authorize('admin'), controller.listDocuments);
router.post('/query', controller.query);

module.exports = router;
