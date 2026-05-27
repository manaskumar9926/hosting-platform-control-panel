import express from 'express';
import cors from 'cors';
import morgan from 'morgan';
import mongoose from 'mongoose';
import { env } from './config/env.js';
import { errorHandler } from './middlewares/error.middleware.js';
import { notFoundHandler } from './middlewares/notFound.middleware.js';
import deploymentRoutes from './routes/deployment.routes.js';
import { redisConnection } from './config/redis.js';
import { executeCommand } from './utils/commandExecutor.js';

const app = express();

// Middlewares
app.use(cors({
  origin: env.frontendUrl,
  credentials: true
}));
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
if (env.nodeEnv === 'development') {
  app.use(morgan('dev'));
}

// Routes
app.use('/api/deployments', deploymentRoutes);

// Health check endpoint
app.get('/api/health', async (req, res) => {
  const mongoStatus = mongoose.connection.readyState === 1 ? 'connected' : 'disconnected';
  
  let redisStatus = 'disconnected';
  try {
    const ping = await redisConnection.ping();
    if (ping === 'PONG') redisStatus = 'connected';
  } catch (err) {
    redisStatus = 'disconnected';
  }

  let dockerStatus = 'offline';
  try {
    const daemonCheck = await executeCommand('docker info');
    if (daemonCheck.success) {
      dockerStatus = 'online';
    }
  } catch (err) {
    dockerStatus = 'offline';
  }

  res.status(200).json({
    status: 'ok',
    services: {
      mongodb: mongoStatus,
      redis: redisStatus,
      docker: dockerStatus
    }
  });
});

// Error handling
app.use(notFoundHandler);
app.use(errorHandler);

export default app;
