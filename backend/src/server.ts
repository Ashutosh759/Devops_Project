import http from 'http';
import app from './app';
import { config } from './config/environment';
import { connectDB } from './config/db';
import { socketService } from './services/socket.service';
import { logger } from './utils/logger';

const startServer = async () => {
  try {
    // 1. Connect database
    await connectDB();

    // 2. Create HTTP Server
    const server = http.createServer(app);

    // 3. Initialize Socket.IO
    socketService.init(server);

    // 4. Start Server
    server.listen(config.port, () => {
      logger.info(`====================================================`);
      logger.info(`   Logistics Command Tower Server running in ${config.env} mode`);
      logger.info(`   Listening on port: ${config.port}`);
      logger.info(`   API Endpoint: http://localhost:${config.port}/api`);
      logger.info(`====================================================`);
    });

    // Handle process events
    process.on('unhandledRejection', (reason, promise) => {
      logger.error('Unhandled Rejection at:', promise, 'reason:', reason);
    });

    process.on('uncaughtException', (error) => {
      logger.error('Uncaught Exception thrown:', error);
      process.exit(1);
    });

  } catch (error) {
    logger.error(`Failed to initialize server: ${(error as Error).message}`);
    process.exit(1);
  }
};

startServer();
