import { executeCommand } from '../utils/commandExecutor.js';
import { logger } from '../utils/logger.js';

// Sanitize client name for Docker compatibility
export const sanitizeContainerName = (clientName) => {
  return clientName
    .toLowerCase()
    .replace(/[^a-z0-9_.-]/g, '-') // Replace disallowed characters with hyphen
    .replace(/^-+|-+$/g, '') // Trim leading/trailing hyphens
    .substring(0, 63); // Max length rule for convenience
};

export const dockerService = {
  // Run Docker deployment: check daemon, pull image, run container
  deployContainer: async (deploymentData, logCallback = async () => {}) => {
    const containerName = sanitizeContainerName(`${deploymentData.clientName}-app`);
    const image = deploymentData.image.trim();
    const runLogs = [];

    const addLog = async (logText) => {
      const timestampedLog = `[${new Date().toLocaleTimeString()}] ${logText}`;
      runLogs.push(timestampedLog);
      await logCallback(timestampedLog);
    };

    // Check Docker daemon status
    await addLog('Checking Docker daemon status...');
    const daemonCheck = await executeCommand('docker info');
    if (!daemonCheck.success) {
      const errorMsg = 'Docker daemon is not running or unreachable. Please start Docker Desktop.';
      await addLog(`CRITICAL ERROR: ${errorMsg}`);
      throw new Error(errorMsg);
    }
    await addLog('Docker daemon is online.');

    // Remove conflicting container if it exists
    await addLog(`Checking if container "${containerName}" already exists...`);
    const existingCheck = await executeCommand(`docker ps -a --filter "name=${containerName}" --format "{{.Names}}"`);
    if (existingCheck.success && existingCheck.stdout.includes(containerName)) {
      await addLog(`Conflict detected: container "${containerName}" exists. Stopping and removing...`);
      
      // Stop container
      await executeCommand(`docker stop ${containerName}`);
      await addLog('Existing container stopped.');
      
      // Remove container
      await executeCommand(`docker rm ${containerName}`);
      await addLog('Existing container removed.');
    } else {
      await addLog('No conflicting container found.');
    }

    // Pull image
    await addLog(`Pulling image: ${image}...`);
    const pullResult = await executeCommand(`docker pull ${image}`);
    if (!pullResult.success) {
      const errorMsg = `Failed to pull image "${image}". Check the image name and registry connectivity.`;
      await addLog(`ERROR: ${errorMsg}`);
      throw new Error(errorMsg);
    }
    await addLog(`Image "${image}" pulled successfully.`);

    // Run container
    await addLog(`Starting container "${containerName}" with image "${image}"...`);
    const runResult = await executeCommand(`docker run -d --name ${containerName} ${image}`);
    if (!runResult.success) {
      const errorMsg = `Failed to run container "${containerName}". Docker run exited with error.`;
      await addLog(`ERROR: ${errorMsg}`);
      throw new Error(errorMsg);
    }

    const containerId = runResult.stdout.substring(0, 12);
    await addLog(`Container started successfully! ID: ${containerId}`);

    return {
      containerId,
      containerName,
      logs: runLogs
    };
  },

  // Clean up container on failure
  cleanupContainer: async (containerName) => {
    logger.info(`Cleaning up container "${containerName}"...`);
    await executeCommand(`docker stop ${containerName}`);
    await executeCommand(`docker rm ${containerName}`);
    logger.info(`Container "${containerName}" cleaned up successfully.`);
  },

  // Check if container exists
  containerExists: async (containerName) => {
    const result = await executeCommand(`docker ps -a --filter "name=${containerName}" --format "{{.Names}}"`);
    return result.success && result.stdout.trim().split('\n').includes(containerName);
  },

  // Check if container is running
  isContainerRunning: async (containerName) => {
    const result = await executeCommand(`docker ps --filter "name=${containerName}" --filter "status=running" --format "{{.Names}}"`);
    return result.success && result.stdout.trim().split('\n').includes(containerName);
  },

  // Start container
  startContainer: async (containerName) => {
    logger.info(`Docker starting container: ${containerName}`);
    const result = await executeCommand(`docker start ${containerName}`);
    if (!result.success) {
      throw new Error(`Failed to start container: ${result.stderr || 'Unknown error'}`);
    }
    return result;
  },

  // Stop container
  stopContainer: async (containerName) => {
    logger.info(`Docker stopping container: ${containerName}`);
    const result = await executeCommand(`docker stop ${containerName}`);
    if (!result.success) {
      throw new Error(`Failed to stop container: ${result.stderr || 'Unknown error'}`);
    }
    return result;
  },

  // Remove container forcefully
  deleteContainer: async (containerName) => {
    logger.info(`Docker force removing container: ${containerName}`);
    const result = await executeCommand(`docker rm -f ${containerName}`);
    if (!result.success) {
      throw new Error(`Failed to delete container: ${result.stderr || 'Unknown error'}`);
    }
    return result;
  }
};
