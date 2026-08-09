const { Server } = require('socket.io');
const { verifyAccessToken } = require('../utils/jwt');
const { clientUrl } = require('../config/env');
const { setIO } = require('../config/socket');
const registerChatHandlers = require('./chat.socket');
const logger = require('../utils/logger');

function initSocket(httpServer) {
  const io = new Server(httpServer, {
    cors: { origin: clientUrl, credentials: true },
  });

  io.use((socket, next) => {
    try {
      const token = socket.handshake.auth?.token || socket.handshake.query?.token;
      if (!token) return next(new Error('Authentication token missing'));
      const decoded = verifyAccessToken(token);
      socket.userId = decoded.sub;
      socket.role = decoded.role;
      next();
    } catch (err) {
      next(new Error('Invalid or expired token'));
    }
  });

  io.on('connection', (socket) => {
    logger.info(`Socket connected: user=${socket.userId} socket=${socket.id}`);
    socket.join(`user:${socket.userId}`);
    if (socket.role === 'admin') socket.join('admins');

    registerChatHandlers(io, socket);

    socket.on('disconnect', () => {
      logger.info(`Socket disconnected: user=${socket.userId} socket=${socket.id}`);
    });
  });

  setIO(io);
  return io;
}

module.exports = initSocket;
