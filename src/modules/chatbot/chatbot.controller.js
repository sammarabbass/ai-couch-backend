const asyncHandler = require('../../utils/asyncHandler');
const { success } = require('../../utils/apiResponse');
const chatbotService = require('./chatbot.service');
const { getIO } = require('../../config/socket');

const createChat = asyncHandler(async (req, res) => {
  const chat = await chatbotService.createChat(req.user._id, req.body.title);
  return success(res, 201, 'Chat created', chat);
});

const listChats = asyncHandler(async (req, res) => {
  const chats = await chatbotService.listChats(req.user._id);
  return success(res, 200, 'Chats fetched', chats);
});

const getMessages = asyncHandler(async (req, res) => {
  const messages = await chatbotService.getMessages(req.params.chatId, req.user._id);
  return success(res, 200, 'Messages fetched', messages);
});

const sendMessage = asyncHandler(async (req, res) => {
  const message = await chatbotService.sendMessage({
    chatId: req.params.chatId,
    userId: req.user._id,
    content: req.body.content,
    useRag: req.body.useRag !== false,
  });

  try {
    getIO().to(`user:${req.user._id}`).emit('chat:message', message);
  } catch (err) {
    // Socket.IO may not be initialized in some environments (e.g. tests); ignore.
  }

  return success(res, 201, 'Message sent', message);
});

module.exports = { createChat, listChats, getMessages, sendMessage };
