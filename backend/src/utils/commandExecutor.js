import { exec } from 'child_process';
import { logger } from './logger.js';

// Run a shell command and return output as a Promise
export const executeCommand = (command, options = { timeout: 30000 }) => {
  return new Promise((resolve) => {
    logger.debug(`Executing command: ${command}`);
    
    exec(command, options, (error, stdout, stderr) => {
      const trimmedStdout = stdout ? stdout.trim() : '';
      const trimmedStderr = stderr ? stderr.trim() : '';

      if (error) {
        logger.error(`Command failed [${command}]: ${error.message}`);
        // Check for Docker daemon errors
        if (
          error.message.includes('cannot connect to the Docker daemon') || 
          error.message.includes('is the docker daemon running') ||
          error.message.includes('Docker Desktop is not running')
        ) {
          logger.error('Docker daemon seems to be offline.');
        }

        resolve({
          stdout: trimmedStdout,
          stderr: trimmedStderr || error.message,
          success: false
        });
        return;
      }

      logger.debug(`Command succeeded [${command}]`);
      resolve({
        stdout: trimmedStdout,
        stderr: trimmedStderr,
        success: true
      });
    });
  });
};
