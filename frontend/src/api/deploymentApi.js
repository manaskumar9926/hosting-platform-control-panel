import axios from 'axios';

const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || 'http://localhost:5000/api',
  headers: {
    'Content-Type': 'application/json'
  }
});

export const deploymentApi = {
  createDeployment: async (data) => {
    const response = await api.post('/deployments/deploy', data);
    return response.data;
  },
  
  getDeploymentStatus: async (id) => {
    const response = await api.get(`/deployments/status/${id}`);
    return response.data;
  },

  getAllDeployments: async () => {
    const response = await api.get('/deployments');
    return response.data;
  },

  retryDeployment: async (id) => {
    const response = await api.post(`/deployments/status/${id}/retry`);
    return response.data;
  },

  startContainer: async (id) => {
    const response = await api.post(`/deployments/${id}/start`);
    return response.data;
  },

  stopContainer: async (id) => {
    const response = await api.post(`/deployments/${id}/stop`);
    return response.data;
  },

  deleteDeployment: async (id) => {
    const response = await api.delete(`/deployments/${id}`);
    return response.data;
  }
};
