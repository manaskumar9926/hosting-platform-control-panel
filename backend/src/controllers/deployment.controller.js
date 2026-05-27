import { asyncHandler } from '../utils/asyncHandler.js';
import { ApiResponse } from '../utils/ApiResponse.js';
import { deploymentService } from '../services/deployment.service.js';

export const createDeployment = asyncHandler(async (req, res) => {
  const { clientName, domain, image } = req.body;
  
  const deployment = await deploymentService.createDeployment({
    clientName,
    domain,
    image
  });

  return res.status(201).json(
    new ApiResponse(201, deployment, 'Deployment started successfully')
  );
});

export const getDeploymentStatus = asyncHandler(async (req, res) => {
  const { id } = req.params;
  
  const deployment = await deploymentService.getDeploymentStatus(id);

  return res.status(200).json(
    new ApiResponse(200, deployment, 'Deployment status fetched successfully')
  );
});

export const getAllDeployments = asyncHandler(async (req, res) => {
  const deployments = await deploymentService.getAllDeployments();
  return res.status(200).json(
    new ApiResponse(200, deployments, 'Deployments fetched successfully')
  );
});

export const retryDeployment = asyncHandler(async (req, res) => {
  const { id } = req.params;
  const deployment = await deploymentService.retryDeployment(id);
  return res.status(200).json(
    new ApiResponse(200, deployment, 'Retry job queued successfully')
  );
});

export const startDeployment = asyncHandler(async (req, res) => {
  const { id } = req.params;
  const deployment = await deploymentService.startContainer(id);
  return res.status(200).json(
    new ApiResponse(200, deployment, 'Container started successfully')
  );
});

export const stopDeployment = asyncHandler(async (req, res) => {
  const { id } = req.params;
  const deployment = await deploymentService.stopContainer(id);
  return res.status(200).json(
    new ApiResponse(200, deployment, 'Container stopped successfully')
  );
});

export const deleteDeployment = asyncHandler(async (req, res) => {
  const { id } = req.params;
  const deployment = await deploymentService.deleteDeployment(id);
  return res.status(200).json(
    new ApiResponse(200, deployment, 'Deployment deleted successfully')
  );
});
