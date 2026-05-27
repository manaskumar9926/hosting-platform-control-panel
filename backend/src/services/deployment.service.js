import { Deployment } from '../models/deployment.model.js';
import { queueService } from './queue.service.js';
import { ApiError } from '../utils/ApiError.js';
import { DEPLOYMENT_STATUS } from '../constants/deploymentStatus.js';
import { dockerService, sanitizeContainerName } from './docker.service.js';

export const deploymentService = {
  createDeployment: async (deploymentData) => {
    const deployment = await Deployment.create({
      clientName: deploymentData.clientName,
      domain: deploymentData.domain,
      image: deploymentData.image,
      status: DEPLOYMENT_STATUS.PENDING,
      logs: [`[${new Date().toLocaleTimeString()}] [System] Deployment initialized.`]
    });

    await queueService.addDeploymentJob(deployment._id, {
      clientName: deployment.clientName,
      domain: deployment.domain,
      image: deployment.image
    });

    return deployment;
  },

  getDeploymentStatus: async (deploymentId) => {
    const deployment = await Deployment.findById(deploymentId);
    if (!deployment) {
      throw new ApiError(404, 'Deployment not found');
    }
    return deployment;
  },

  getAllDeployments: async () => {
    return await Deployment.find().sort({ createdAt: -1 });
  },

  retryDeployment: async (deploymentId) => {
    const deployment = await Deployment.findById(deploymentId);
    if (!deployment) {
      throw new ApiError(404, 'Deployment not found');
    }

    if (deployment.status !== DEPLOYMENT_STATUS.FAILED) {
      throw new ApiError(400, 'Only failed deployments can be retried');
    }

    // Reset deployment status and logs
    deployment.status = DEPLOYMENT_STATUS.PENDING;
    deployment.logs = [`[${new Date().toLocaleTimeString()}] [System] Retrying deployment...`];
    await deployment.save();

    await queueService.addDeploymentJob(deployment._id, {
      clientName: deployment.clientName,
      domain: deployment.domain,
      image: deployment.image
    });

    return deployment;
  },

  startContainer: async (deploymentId) => {
    const deployment = await Deployment.findById(deploymentId);
    if (!deployment) {
      throw new ApiError(404, 'Deployment not found');
    }

    const containerName = sanitizeContainerName(`${deployment.clientName}-app`);

    // Verify container exists
    const exists = await dockerService.containerExists(containerName);
    if (!exists) {
      throw new ApiError(404, `Container "${containerName}" does not exist on Docker engine`);
    }

    // Prevent starting if already running
    const isRunning = await dockerService.isContainerRunning(containerName);
    if (isRunning) {
      throw new ApiError(400, `Container "${containerName}" is already running`);
    }

    // Start container
    await dockerService.startContainer(containerName);

    // Update status
    deployment.status = DEPLOYMENT_STATUS.RUNNING;
    deployment.logs.push(`[${new Date().toLocaleTimeString()}] [System] Container started successfully.`);
    await deployment.save();

    return deployment;
  },

  stopContainer: async (deploymentId) => {
    const deployment = await Deployment.findById(deploymentId);
    if (!deployment) {
      throw new ApiError(404, 'Deployment not found');
    }

    const containerName = sanitizeContainerName(`${deployment.clientName}-app`);

    // Verify container exists
    const exists = await dockerService.containerExists(containerName);
    if (!exists) {
      throw new ApiError(404, `Container "${containerName}" does not exist on Docker engine`);
    }

    // Prevent stopping if already stopped
    const isRunning = await dockerService.isContainerRunning(containerName);
    if (!isRunning) {
      throw new ApiError(400, `Container "${containerName}" is already stopped`);
    }

    // Stop container
    await dockerService.stopContainer(containerName);

    // Update status
    deployment.status = DEPLOYMENT_STATUS.STOPPED;
    deployment.logs.push(`[${new Date().toLocaleTimeString()}] [System] Container stopped successfully.`);
    await deployment.save();

    return deployment;
  },

  deleteDeployment: async (deploymentId) => {
    const deployment = await Deployment.findById(deploymentId);
    if (!deployment) {
      throw new ApiError(404, 'Deployment not found');
    }

    const containerName = sanitizeContainerName(`${deployment.clientName}-app`);

    // Prevent delete if container is missing
    const exists = await dockerService.containerExists(containerName);
    if (!exists) {
      throw new ApiError(400, `Cannot delete. Container "${containerName}" is missing on Docker engine.`);
    }

    // Force delete container
    await dockerService.deleteContainer(containerName);

    // Update status
    deployment.status = DEPLOYMENT_STATUS.DELETED;
    deployment.logs.push(`[${new Date().toLocaleTimeString()}] [System] Container deleted successfully.`);
    await deployment.save();

    return deployment;
  }
};
