const Chat = require('../../models/Chat');
const Message = require('../../models/Message');
const { chatCompletion } = require('../../ai/aiClient');
const { retrieveContext } = require('../rag/retrieval.service');
const ApiError = require('../../utils/apiError');

async function createChat(userId, title) {
  return Chat.create({ user: userId, title: title || 'New conversation' });
}

async function listChats(userId) {
  return Chat.find({ user: userId, isArchived: false }).sort({ updatedAt: -1 });
}

async function getMessages(chatId, userId) {
  const chat = await Chat.findOne({ _id: chatId, user: userId });
  if (!chat) throw new ApiError(404, 'Chat not found');
  return Message.find({ chat: chatId }).sort({ createdAt: 1 });
}

async function sendMessage({ chatId, userId, content, useRag = true }) {
  const chat = await Chat.findOne({ _id: chatId, user: userId });
  if (!chat) throw new ApiError(404, 'Chat not found');

  await Message.create({ chat: chatId, role: 'user', content });

  let contextBlock = '';
  let citations = [];
  if (useRag) {
    const { context, sources } = await retrieveContext({ query: content, userId });
    contextBlock = context;
    citations = sources;
  }

  const history = await Message.find({ chat: chatId }).sort({ createdAt: 1 }).limit(20);
  const messages = [
    {
      role: 'system',
      content: `You are a helpful assistant. Use the following context if relevant:\n${
        contextBlock || 'No additional context.'
      }`,
    },
    ...history.map((m) => ({ role: m.role, content: m.content })),
  ];

  const reply = await chatCompletion({ messages, userId, feature: 'chatbot' });

  const assistantMessage = await Message.create({
    chat: chatId,
    role: 'assistant',
    content: reply,
    citations,
  });

  chat.updatedAt = new Date();
  await chat.save();

  return assistantMessage;
}

module.exports = { createChat, listChats, getMessages, sendMessage };
