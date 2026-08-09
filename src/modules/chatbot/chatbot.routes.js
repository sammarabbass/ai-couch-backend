const router = require('express').Router();
const controller = require('./chatbot.controller');
const authenticate = require('../../middlewares/authenticate');

router.use(authenticate);

router.post('/chats', controller.createChat);
router.get('/chats', controller.listChats);
router.get('/chats/:chatId/messages', controller.getMessages);
router.post('/chats/:chatId/messages', controller.sendMessage);

module.exports = router;
