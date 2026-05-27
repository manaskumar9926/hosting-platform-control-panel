import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { HardDrive, Server, RefreshCw, Sliders, Database } from 'lucide-react';

export const Settings = () => {
  const [health, setHealth] = useState({
    mongodb: 'checking',
    redis: 'checking',
    docker: 'checking'
  });
  const [checking, setChecking] = useState(false);

  const checkHealth = async () => {
    setChecking(true);
    try {
      const url = (import.meta.env.VITE_API_URL || 'http://localhost:5000/api') + '/health';
      const response = await axios.get(url);
      if (response.data && response.data.services) {
        setHealth(response.data.services);
      }
    } catch (err) {
      console.error(err);
      setHealth({ mongodb: 'disconnected', redis: 'disconnected', docker: 'offline' });
    } finally {
      setChecking(false);
    }
  };

  useEffect(() => {
    checkHealth();
  }, []);

  const getStatusColor = (val) => {
    if (val === 'connected' || val === 'online') return 'text-emerald-400 bg-emerald-950/20 border-emerald-900/30';
    if (val === 'disconnected' || val === 'offline') return 'text-rose-400 bg-rose-950/20 border-rose-900/30';
    return 'text-amber-400 bg-amber-950/20 border-amber-900/30 animate-pulse';
  };

  return (
    <div className="space-y-8">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold text-white tracking-tight">System Settings</h2>
          <p className="text-sm text-slate-400">Configure environments and review connection status of backend infrastructure.</p>
        </div>
        <button 
          onClick={checkHealth}
          disabled={checking}
          className="flex items-center gap-1.5 px-4 py-2 bg-slate-900 hover:bg-slate-850 border border-slate-800 text-xs font-semibold rounded-xl text-slate-300 hover:text-white transition-all disabled:opacity-50"
        >
          <RefreshCw className={`w-3.5 h-3.5 ${checking ? 'animate-spin' : ''}`} />
          <span>Sync Status</span>
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="bg-[#0a0d16] border border-slate-900 rounded-2xl p-6 flex flex-col justify-between h-40">
          <div className="flex items-center justify-between">
            <h4 className="font-semibold text-slate-200 flex items-center gap-2">
              <HardDrive className="w-4 h-4 text-blue-500" />
              Docker Desktop
            </h4>
            <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold border tracking-wider uppercase ${getStatusColor(health.docker)}`}>
              {health.docker}
            </span>
          </div>
          <div>
            <p className="text-xs text-slate-500 leading-relaxed">Verifies access to the local Docker daemon socket via shell executors.</p>
          </div>
        </div>

        <div className="bg-[#0a0d16] border border-slate-900 rounded-2xl p-6 flex flex-col justify-between h-40">
          <div className="flex items-center justify-between">
            <h4 className="font-semibold text-slate-200 flex items-center gap-2">
              <RefreshCw className="w-4 h-4 text-purple-500" />
              Redis (BullMQ)
            </h4>
            <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold border tracking-wider uppercase ${getStatusColor(health.redis)}`}>
              {health.redis}
            </span>
          </div>
          <div>
            <p className="text-xs text-slate-500 leading-relaxed">Handles temporary caching and queue messaging for out-of-band jobs.</p>
          </div>
        </div>

        <div className="bg-[#0a0d16] border border-slate-900 rounded-2xl p-6 flex flex-col justify-between h-40">
          <div className="flex items-center justify-between">
            <h4 className="font-semibold text-slate-200 flex items-center gap-2">
              <Database className="w-4 h-4 text-emerald-500" />
              MongoDB Database
            </h4>
            <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold border tracking-wider uppercase ${getStatusColor(health.mongodb)}`}>
              {health.mongodb}
            </span>
          </div>
          <div>
            <p className="text-xs text-slate-500 leading-relaxed">Primary database layer holding historical deployment registers and step logs.</p>
          </div>
        </div>
      </div>

      <div className="bg-[#0a0d16] border border-slate-900 rounded-2xl p-6 space-y-6">
        <div>
          <h3 className="font-bold text-slate-100 flex items-center gap-2">
            <Sliders className="w-4 h-4 text-blue-500" />
            Environment Variables
          </h3>
          <p className="text-xs text-slate-400 mt-0.5">Read-only global configuration mapping</p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 font-mono text-xs">
          <div className="bg-black/40 border border-slate-950 rounded-xl p-3.5 flex justify-between items-center">
            <span className="text-slate-500">API_BASE_URL</span>
            <span className="text-blue-400 font-semibold">{import.meta.env.VITE_API_URL || 'http://localhost:5000/api'}</span>
          </div>

          <div className="bg-black/40 border border-slate-950 rounded-xl p-3.5 flex justify-between items-center">
            <span className="text-slate-500">CLUSTER_ENVIRONMENT</span>
            <span className="text-emerald-400 font-semibold">development</span>
          </div>

          <div className="bg-black/40 border border-slate-950 rounded-xl p-3.5 flex justify-between items-center">
            <span className="text-slate-500">SCHEDULER_PROVIDER</span>
            <span className="text-purple-400 font-semibold">BullMQ Redis</span>
          </div>

          <div className="bg-black/40 border border-slate-950 rounded-xl p-3.5 flex justify-between items-center">
            <span className="text-slate-500">CONTAINER_VIRTUALIZATION</span>
            <span className="text-cyan-400 font-semibold">Local Docker Engine</span>
          </div>
        </div>
      </div>
    </div>
  );
};
