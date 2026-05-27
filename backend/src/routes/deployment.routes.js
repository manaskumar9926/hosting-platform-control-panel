import express from 'express';
import { 
  createDeployment, 
  getDeploymentStatus, 
  getAllDeployments, 
  retryDeployment,
  startDeployment,
  stopDeployment,
  deleteDeployment
} from '../controllers/deployment.controller.js';
import { validateDeployment } from '../validators/deployment.validator.js';

const router = express.Router();

router.post('/deploy', validateDeployment, createDeployment);
router.get('/status/:id', getDeploymentStatus);
router.get('/', getAllDeployments);
router.post('/status/:id/retry', retryDeployment);

// Lifecycle actions
router.post('/:id/start', startDeployment);
router.post('/:id/stop', stopDeployment);
router.delete('/:id', deleteDeployment);

export default router;
