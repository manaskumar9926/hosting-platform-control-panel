import { Queue } from 'bullmq';
import { env } from '../config/env.js';
import { logger } from '../utils/logger.js';

export const deploymentQueue = new Queue('deployment-queue', {
  connection: {
    host: env.redisHost,
    port: env.redisPort,
  },
  defaultJobOptions: {
    attempts: 3,
    backoff: {
      type: 'exponential',
      delay: 1000,
    },
    removeOnComplete: true,
    removeOnFail: false
  }
});

export const queueService = {
  addDeploymentJob: async (deploymentId, deploymentData) => {
    logger.info(`Adding deployment job for ID: ${deploymentId} to queue`);
    const job = await deploymentQueue.add('deploy', {
      deploymentId,
      ...deploymentData
    });
    return job;
  }
};
