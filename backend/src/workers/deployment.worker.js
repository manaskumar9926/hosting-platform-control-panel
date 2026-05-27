import { Worker } from 'bullmq';
import { env } from '../config/env.js';
import { logger } from '../utils/logger.js';
import { Deployment } from '../models/deployment.model.js';
import { DEPLOYMENT_STATUS } from '../constants/deploymentStatus.js';
import { dockerService, sanitizeContainerName } from '../services/docker.service.js';
import { lambdaService } from '../services/lambda.service.js';

// Background worker for Docker deployments and Lambda routing
const processDeploymentJob = async (job) => {
  const { deploymentId, clientName, domain, image } = job.data;
  logger.info(`Starting background queue processing for deployment: ${deploymentId}`);

  // Reusable progress logger
  const writeProgressLog = async (logText) => {
    const timestampedLog = logText.startsWith('[') ? logText : `[${new Date().toISOString()}] ${logText}`;
    await Deployment.findByIdAndUpdate(deploymentId, {
      $push: { logs: timestampedLog }
    });
  };

  const containerName = sanitizeContainerName(`${clientName}-app`);
  let containerStarted = false;

  try {
    // Set status to running
    await Deployment.findByIdAndUpdate(deploymentId, {
      status: DEPLOYMENT_STATUS.RUNNING
    });
    await writeProgressLog('Deployment state set to RUNNING. Starting orchestrations.');

    // Deploy container
    const dockerResult = await dockerService.deployContainer(
      { clientName, image },
      writeProgressLog
    );
    containerStarted = true;

    // Set up routing via Lambda
    await writeProgressLog(`Invoking AWS Lambda for domain routing configuration [${domain}]...`);
    await lambdaService.invokeLambda({ domain });
    await writeProgressLog('AWS Lambda invocation succeeded. Routing verified.');

    // Update deployment status to completed
    await Deployment.findByIdAndUpdate(deploymentId, {
      status: DEPLOYMENT_STATUS.COMPLETED
    });
    await writeProgressLog(`Deployment completed successfully! Container Name: ${dockerResult.containerName}, ID: ${dockerResult.containerId}`);

  } catch (error) {
    logger.error(`Deployment orchestration failure for ID: ${deploymentId} - ${error.message}`);
    await writeProgressLog(`DEPLOYMENT FAILED: ${error.message}`);

    // Clean up container if it was started
    if (containerStarted) {
      await writeProgressLog(`Initiating rollback cleanup for container: ${containerName}`);
      try {
        await dockerService.cleanupContainer(containerName);
        await writeProgressLog(`Rollback completed: Container ${containerName} removed.`);
      } catch (cleanupError) {
        logger.error(`Failed to clean up container on rollback: ${cleanupError.message}`);
        await writeProgressLog(`ROLLBACK WARNING: Failed to clean up container ${containerName}`);
      }
    }

    // Set status to failed
    await Deployment.findByIdAndUpdate(deploymentId, {
      status: DEPLOYMENT_STATUS.FAILED
    });

    throw error;
  }
};

export const initWorker = () => {
  const worker = new Worker('deployment-queue', processDeploymentJob, {
    connection: {
      host: env.redisHost,
      port: env.redisPort,
    }
  });

  worker.on('completed', (job) => {
    logger.info(`BullMQ Job ${job.id} finalized successfully`);
  });

  worker.on('failed', (job, err) => {
    logger.error(`BullMQ Job ${job.id} failed: ${err.message}`);
  });

  logger.info('BullMQ Worker listening on "deployment-queue"');
  return worker;
};
