import { useState, useEffect, useCallback } from 'react';
import { deploymentApi } from '../api/deploymentApi.js';

export const useDeploymentStatus = (initialDeploymentId = null) => {
  const [deploymentId, setDeploymentId] = useState(initialDeploymentId);
  const [status, setStatus] = useState(null);
  const [logs, setLogs] = useState([]);
  const [error, setError] = useState(null);
  const [isPolling, setIsPolling] = useState(false);

  const fetchStatus = useCallback(async () => {
    if (!deploymentId) return;

    try {
      const response = await deploymentApi.getDeploymentStatus(deploymentId);
      const data = response.data;
      
      setStatus(data.status);
      setLogs(data.logs);
      
      if (data.status === 'COMPLETED' || data.status === 'FAILED') {
        setIsPolling(false);
      }
    } catch (err) {
      console.error('Error fetching deployment status:', err);
      setError('Failed to fetch status');
      setIsPolling(false);
    }
  }, [deploymentId]);

  useEffect(() => {
    let intervalId;

    if (isPolling) {
      fetchStatus();
      intervalId = setInterval(fetchStatus, 3000);
    }

    return () => {
      if (intervalId) clearInterval(intervalId);
    };
  }, [isPolling, fetchStatus]);

  const startPolling = (id) => {
    setDeploymentId(id);
    setIsPolling(true);
    setError(null);
    setStatus('PENDING');
    setLogs([]);
  };

  return { status, logs, error, isPolling, startPolling, deploymentId };
};
