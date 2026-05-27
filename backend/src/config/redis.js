import Redis from 'ioredis';
import { env } from './env.js';
import { logger } from '../utils/logger.js';

export const redisConnection = new Redis({
  host: env.redisHost,
  port: env.redisPort,
  maxRetriesPerRequest: null,
});

redisConnection.on('connect', () => {
  logger.info('Redis Connected Successfully');
});

redisConnection.on('error', (err) => {
  logger.error(`Redis connection error: ${err.message}`);
});
