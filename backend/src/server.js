import app from './app.js';
import { env } from './config/env.js';
import { connectDB } from './config/db.js';
import { logger } from './utils/logger.js';
import { initWorker } from './workers/deployment.worker.js';

const startServer = async () => {
  try {
    // Connect to MongoDB
    await connectDB();

    // Start background worker
    initWorker();

    // Start Express Server
    app.listen(env.port, () => {
      logger.info(`Server is running in ${env.nodeEnv} mode on port ${env.port}`);
    });
  } catch (error) {
    logger.error(`Failed to start server: ${error.message}`);
    process.exit(1);
  }
};

startServer();
