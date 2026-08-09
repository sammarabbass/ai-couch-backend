const http = require('http');
const app = require('./app');
const connectDB = require('./config/db');
const initSocket = require('./sockets');
const { port } = require('./config/env');
const logger = require('./utils/logger');

async function start() {
  await connectDB();

  const server = http.createServer(app);
  initSocket(server);

  server.listen(port, () => {
    logger.info(`Server running on port ${port}`);
  });

  process.on('unhandledRejection', (err) => {
    logger.error(`Unhandled rejection: ${err.message}`);
    server.close(() => process.exit(1));
  });
}

start();
