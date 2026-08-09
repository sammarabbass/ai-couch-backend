const chatbotService = require('../modules/chatbot/chatbot.service');
const logger = require('../utils/logger');

function registerChatHandlers(io, socket) {
  socket.on('chat:send', async ({ chatId, content, useRag = true }, callback) => {
    try {
      const message = await chatbotService.sendMessage({
        chatId,
        userId: socket.userId,
        content,
        useRag,
      });
      io.to(`user:${socket.userId}`).emit('chat:message', message);
      if (callback) callback({ success: true, message });
    } catch (err) {
      logger.error(`chat:send failed: ${err.message}`);
      if (callback) callback({ success: false, error: err.message });
    }
  });
}

module.exports = registerChatHandlers;
