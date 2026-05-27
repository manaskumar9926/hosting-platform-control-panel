import { logger } from '../utils/logger.js';
import { sleep } from '../utils/sleep.js';

export const lambdaService = {
  invokeLambda: async (deploymentData) => {
    logger.info(`Invoking AWS Lambda for domain setup: ${deploymentData.domain}`);
    
    // Simulate AWS Lambda invocation delay
    await sleep(1500);

    logger.info(`Successfully invoked AWS Lambda for domain: ${deploymentData.domain}`);
    return {
      requestId: `sim-req-${Date.now()}`,
      statusCode: 200
    };
  }
};
