import React, { useState, useEffect, useCallback } from 'react';
import { DeploymentForm } from '../components/DeploymentForm';
import { StatusCard } from '../components/StatusCard';
import { useDeploymentStatus } from '../hooks/useDeploymentStatus';
import { deploymentApi } from '../api/deploymentApi';
import {
  Layers, CheckCircle, AlertCircle, RefreshCw, Terminal, Layers3, Server
} from 'lucide-react';

export const Dashboard = () => {
  const [deploymentsList, setDeploymentsList] = useState([]);
  const [loadingList, setLoadingList] = useState(true);
  const [selectedDeploymentId, setSelectedDeploymentId] = useState(null);
  const [retryingIds, setRetryingIds] = useState([]);

  const { status: activeStatus, logs: activeLogs, isPolling, startPolling } = useDeploymentStatus();

  const fetchDeployments = useCallback(async () => {
    try {
      const response = await deploymentApi.getAllDeployments();
      if (response.success) {
        setDeploymentsList(response.data);
      }
    } catch (err) {
      console.error('Failed to sync metrics:', err);
    } finally {
      setLoadingList(false);
    }
  }, []);

  useEffect(() => {
    fetchDeployments();
  }, [fetchDeployments]);

  useEffect(() => {
    let listInterval;
    if (isPolling) {
      listInterval = setInterval(fetchDeployments, 3000);
    } else {
      fetchDeployments();
    }
    return () => {
      if (listInterval) clearInterval(listInterval);
    };
  }, [isPolling, fetchDeployments]);

  const handleDeployStart = (id) => {
    setSelectedDeploymentId(id);
    startPolling(id);
  };

  const handleSelectDeployment = (id) => {
    setSelectedDeploymentId(id);
    startPolling(id);
  };

  const handleRetry = async (e, id) => {
    e.stopPropagation();
    if (retryingIds.includes(id)) return; // Prevent duplicate retries

    setRetryingIds(prev => [...prev, id]);
    try {
      const response = await deploymentApi.retryDeployment(id);
      if (response.success) {
        handleDeployStart(id);
      }
    } catch (err) {
      console.error(err);
      alert(err.response?.data?.message || 'Failed to retry deployment');
    } finally {
      setRetryingIds(prev => prev.filter(item => item !== id));
    }
  };

  const metrics = {
    total: deploymentsList.length,
    running: deploymentsList.filter(d => d.status === 'RUNNING').length,
    completed: deploymentsList.filter(d => d.status === 'COMPLETED').length,
    failed: deploymentsList.filter(d => d.status === 'FAILED').length
  };

  const getSelectedDeploymentLogs = () => {
    if (selectedDeploymentId) {
      const matched = deploymentsList.find(d => d._id === selectedDeploymentId);
      return matched ? matched.logs : [];
    }
    return [];
  };

  const getSelectedDeploymentStatus = () => {
    if (selectedDeploymentId) {
      const matched = deploymentsList.find(d => d._id === selectedDeploymentId);
      return matched ? matched.status : null;
    }
    return null;
  };

  return (
    <div className="space-y-8">
      <div>
        <h2 className="text-2xl font-bold text-white tracking-tight">System Status</h2>
        <p className="text-sm text-slate-400">Orchestrate and monitor your containers dynamically.</p>
      </div>

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-slate-900/40 border border-slate-900 rounded-2xl p-4 flex items-center justify-between">
          <div>
            <p className="text-[10px] text-slate-500 font-bold uppercase tracking-wider">Total Runs</p>
            <h4 className="text-2xl font-bold text-slate-100 mt-1">{loadingList ? '-' : metrics.total}</h4>
          </div>
          <div className="bg-slate-850 p-2.5 rounded-xl border border-slate-800 text-slate-400">
            <Layers3 className="w-5 h-5" />
          </div>
        </div>

        <div className="bg-slate-900/40 border border-slate-900 rounded-2xl p-4 flex items-center justify-between">
          <div>
            <p className="text-[10px] text-slate-500 font-bold uppercase tracking-wider">Running</p>
            <h4 className="text-2xl font-bold text-blue-400 mt-1">{loadingList ? '-' : metrics.running}</h4>
          </div>
          <div className="bg-blue-500/10 p-2.5 rounded-xl border border-blue-500/20 text-blue-400">
            <RefreshCw className="w-5 h-5 animate-spin" />
          </div>
        </div>

        <div className="bg-slate-900/40 border border-slate-900 rounded-2xl p-4 flex items-center justify-between">
          <div>
            <p className="text-[10px] text-slate-500 font-bold uppercase tracking-wider">Completed</p>
            <h4 className="text-2xl font-bold text-emerald-400 mt-1">{loadingList ? '-' : metrics.completed}</h4>
          </div>
          <div className="bg-emerald-500/10 p-2.5 rounded-xl border border-emerald-500/20 text-emerald-400">
            <CheckCircle className="w-5 h-5" />
          </div>
        </div>

        <div className="bg-slate-900/40 border border-slate-900 rounded-2xl p-4 flex items-center justify-between">
          <div>
            <p className="text-[10px] text-slate-500 font-bold uppercase tracking-wider">Failed</p>
            <h4 className="text-2xl font-bold text-rose-500 mt-1">{loadingList ? '-' : metrics.failed}</h4>
          </div>
          <div className="bg-rose-500/10 p-2.5 rounded-xl border border-rose-500/20 text-rose-500">
            <AlertCircle className="w-5 h-5 animate-pulse" />
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        <div className="lg:col-span-5">
          <DeploymentForm onDeployStart={handleDeployStart} />
        </div>

        <div className="lg:col-span-7">
          {selectedDeploymentId ? (
            <StatusCard
              status={isPolling ? activeStatus || getSelectedDeploymentStatus() : getSelectedDeploymentStatus()}
              logs={
                isPolling
                  ? Array.isArray(activeLogs) && activeLogs.length > 0
                    ? activeLogs
                    : getSelectedDeploymentLogs()
                  : getSelectedDeploymentLogs()
              }
              isPolling={isPolling}
            />
          ) : (
            <div className="bg-slate-900/30 border border-slate-900 rounded-2xl p-8 flex flex-col items-center justify-center text-center text-slate-500 h-full min-h-[400px]">
              <Terminal className="w-12 h-12 text-slate-800 mb-4" />
              <h3 className="text-md font-bold text-slate-400 mb-1">Terminal Standby</h3>
              <p className="text-xs text-slate-500 max-w-xs font-mono">Run a container to hook into the engine pipelines.</p>
            </div>
          )}
        </div>
      </div>

      <div className="bg-slate-900/40 border border-slate-900 rounded-2xl p-6">
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-sm font-bold text-slate-200">Recent Deployments</h3>
          <button onClick={fetchDeployments} className="text-xs text-blue-400 hover:text-blue-300">Refresh</button>
        </div>
        <div className="space-y-2">
          {deploymentsList.slice(0, 3).map((deploy) => (
            <div
              key={deploy._id}
              onClick={() => handleSelectDeployment(deploy._id)}
              className={`p-3 rounded-xl border flex items-center justify-between text-xs cursor-pointer transition-all ${deploy._id === selectedDeploymentId
                ? 'bg-blue-600/5 border-blue-500/30'
                : 'bg-black/20 border-slate-900 hover:border-slate-800'
                }`}
            >
              <div className="flex items-center gap-2">
                <Server className="w-3.5 h-3.5 text-slate-500" />
                <span className="font-semibold text-slate-300">{deploy.clientName}</span>
                <span className="text-[10px] text-slate-600 font-mono">({deploy.image})</span>
              </div>
              <div className="flex items-center gap-2">
                <span className={`px-2 py-0.5 rounded-full text-[9px] font-bold border ${deploy.status === 'COMPLETED' ? 'bg-emerald-950/20 text-emerald-400 border-emerald-900/20' :
                  deploy.status === 'FAILED' ? 'bg-rose-950/20 text-rose-400 border-rose-900/20' :
                    'bg-blue-950/20 text-blue-400 border-blue-900/20 animate-pulse'
                  }`}>
                  {deploy.status}
                </span>
                {deploy.status === 'FAILED' && (
                  <button
                    onClick={(e) => handleRetry(e, deploy._id)}
                    disabled={retryingIds.includes(deploy._id)}
                    className="px-2 py-0.5 bg-slate-900 hover:bg-slate-850 rounded border border-slate-800 text-[10px] text-slate-300 disabled:opacity-50"
                  >
                    {retryingIds.includes(deploy._id) ? '...' : 'Retry'}
                  </button>
                )}
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};
