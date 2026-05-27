import React, { useState, useEffect, useCallback } from 'react';
import { deploymentApi } from '../api/deploymentApi';
import { 
  Server, CheckCircle2, XCircle, Clock, Search, ChevronRight, Copy, Check,
  Play, Square, Trash2, Terminal, X, AlertTriangle, RefreshCw
} from 'lucide-react';

export const Deployments = () => {
  const [deployments, setDeployments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [search, setSearch] = useState('');
  const [copiedId, setCopiedId] = useState(null);
  
  // Action states
  const [actionLoadingIds, setActionLoadingIds] = useState({}); // { [id]: 'start' | 'stop' | 'delete' | 'retry' }
  const [deleteConfirmDeployment, setDeleteConfirmDeployment] = useState(null);
  const [viewingLogsDeployment, setViewingLogsDeployment] = useState(null);
  
  const [toasts, setToasts] = useState([]);

  const showToast = (message, type = 'success') => {
    const id = Date.now();
    setToasts((prev) => [...prev, { id, message, type }]);
    setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 4000);
  };

  const fetchDeployments = useCallback(async () => {
    try {
      const response = await deploymentApi.getAllDeployments();
      if (response.success) {
        setDeployments(response.data);
      }
    } catch (err) {
      console.error(err);
      setError('Failed to fetch deployment records.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchDeployments();
  }, [fetchDeployments]);

  const handleStart = async (id) => {
    setActionLoadingIds(prev => ({ ...prev, [id]: 'start' }));
    try {
      const response = await deploymentApi.startContainer(id);
      if (response.success) {
        showToast('Container Started Successfully', 'success');
        fetchDeployments();
      }
    } catch (err) {
      console.error(err);
      showToast(err.response?.data?.message || 'Failed to start container', 'error');
    } finally {
      setActionLoadingIds(prev => ({ ...prev, [id]: null }));
    }
  };

  const handleStop = async (id) => {
    setActionLoadingIds(prev => ({ ...prev, [id]: 'stop' }));
    try {
      const response = await deploymentApi.stopContainer(id);
      if (response.success) {
        showToast('Container Stopped Successfully', 'warning');
        fetchDeployments();
      }
    } catch (err) {
      console.error(err);
      showToast(err.response?.data?.message || 'Failed to stop container', 'error');
    } finally {
      setActionLoadingIds(prev => ({ ...prev, [id]: null }));
    }
  };

  const handleDeleteClick = (deployment) => {
    setDeleteConfirmDeployment(deployment);
  };

  const handleDeleteConfirm = async () => {
    if (!deleteConfirmDeployment) return;
    const id = deleteConfirmDeployment._id;
    setDeleteConfirmDeployment(null);
    setActionLoadingIds(prev => ({ ...prev, [id]: 'delete' }));
    
    try {
      const response = await deploymentApi.deleteDeployment(id);
      if (response.success) {
        showToast('Deployment Deleted Successfully', 'info');
        fetchDeployments();
      }
    } catch (err) {
      console.error(err);
      showToast(err.response?.data?.message || 'Failed to delete deployment', 'error');
    } finally {
      setActionLoadingIds(prev => ({ ...prev, [id]: null }));
    }
  };

  const handleRetry = async (id) => {
    setActionLoadingIds(prev => ({ ...prev, [id]: 'retry' }));
    try {
      const response = await deploymentApi.retryDeployment(id);
      if (response.success) {
        showToast('Retry queued successfully', 'success');
        fetchDeployments();
      }
    } catch (err) {
      console.error(err);
      showToast(err.response?.data?.message || 'Failed to queue retry', 'error');
    } finally {
      setActionLoadingIds(prev => ({ ...prev, [id]: null }));
    }
  };

  const handleCopyId = (e, id) => {
    e.stopPropagation();
    navigator.clipboard.writeText(id);
    setCopiedId(id);
    setTimeout(() => setCopiedId(null), 2000);
  };

  const filteredDeployments = deployments.filter((d) => 
    d.clientName.toLowerCase().includes(search.toLowerCase()) || 
    d.domain.toLowerCase().includes(search.toLowerCase()) ||
    d.image.toLowerCase().includes(search.toLowerCase())
  );

  const getStatusBadgeStyle = (status) => {
    switch (status) {
      case 'RUNNING':
        return 'bg-blue-950/30 text-blue-400 border-blue-900/40';
      case 'COMPLETED':
        return 'bg-emerald-950/30 text-emerald-400 border-emerald-900/40';
      case 'STOPPED':
        return 'bg-amber-950/30 text-amber-400 border-amber-900/40';
      case 'FAILED':
        return 'bg-rose-950/30 text-rose-400 border-rose-900/40';
      case 'DELETED':
        return 'bg-slate-900/30 text-slate-400 border-slate-800';
      default:
        return 'bg-slate-950/30 text-slate-500 border-slate-900 animate-pulse';
    }
  };

  const StatusIcon = ({ status }) => {
    switch (status) {
      case 'PENDING': return <Clock className="w-3.5 h-3.5 animate-pulse text-amber-400" />;
      case 'RUNNING': return <RefreshCw className="w-3.5 h-3.5 animate-spin text-blue-450" />;
      case 'COMPLETED': return <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400" />;
      case 'FAILED': return <XCircle className="w-3.5 h-3.5 text-rose-450" />;
      case 'STOPPED': return <Square className="w-3.5 h-3.5 text-amber-400" />;
      case 'DELETED': return <Trash2 className="w-3.5 h-3.5 text-slate-500" />;
      default: return null;
    }
  };

  return (
    <div className="space-y-8 relative">
      <div className="fixed top-6 right-6 z-55 space-y-3 pointer-events-none">
        {toasts.map((t) => (
          <div 
            key={t.id} 
            className={`px-4 py-3 rounded-xl border backdrop-blur-md shadow-2xl flex items-center gap-3 text-xs font-semibold animate-slide-in pointer-events-auto ${
              t.type === 'success' ? 'bg-emerald-950/80 text-emerald-350 border-emerald-800/40' :
              t.type === 'warning' ? 'bg-amber-950/80 text-amber-350 border-amber-850/40' :
              t.type === 'error' ? 'bg-rose-950/80 text-rose-350 border-rose-850/40' :
              'bg-blue-950/80 text-blue-350 border-blue-850/40'
            }`}
          >
            <div className={`p-1 rounded-md ${
              t.type === 'success' ? 'bg-emerald-500/10' :
              t.type === 'warning' ? 'bg-amber-500/10' :
              t.type === 'error' ? 'bg-rose-500/10' :
              'bg-blue-500/10'
            }`}>
              {t.type === 'success' && <CheckCircle2 className="w-4 h-4 text-emerald-400" />}
              {t.type === 'warning' && <Square className="w-4 h-4 text-amber-400" />}
              {t.type === 'error' && <XCircle className="w-4 h-4 text-rose-400" />}
              {t.type === 'info' && <Trash2 className="w-4 h-4 text-blue-400" />}
            </div>
            <span>{t.message}</span>
          </div>
        ))}
      </div>

      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl font-bold text-white tracking-tight">Deployments Log</h2>
          <p className="text-sm text-slate-400">View and manage all historical and active system instances.</p>
        </div>
        <div className="relative w-full sm:w-64">
          <Search className="w-4 h-4 text-slate-500 absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            placeholder="Search deployments..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full bg-[#0a0d16] border border-slate-900 rounded-xl pl-10 pr-4 py-2 text-sm text-slate-200 placeholder-slate-500 focus:outline-none focus:border-blue-500 transition-all"
          />
        </div>
      </div>

      {loading ? (
        <div className="space-y-3">
          {[1, 2, 3, 4].map(n => (
            <div key={n} className="h-16 w-full bg-slate-900/20 border border-slate-900 rounded-xl animate-pulse"></div>
          ))}
        </div>
      ) : error ? (
        <div className="p-4 bg-red-950/30 border border-red-900/40 rounded-xl text-sm text-red-200">{error}</div>
      ) : filteredDeployments.length === 0 ? (
        <div className="text-center py-20 bg-slate-900/10 border border-dashed border-slate-900 rounded-xl text-slate-500">
          No matching deployment records found.
        </div>
      ) : (
        <div className="bg-[#0a0d16] border border-slate-900 rounded-2xl overflow-hidden shadow-2xl">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-slate-900 text-xs font-bold text-slate-500 uppercase tracking-wider bg-slate-950/30">
                  <th className="p-4 pl-6">Client / Image</th>
                  <th className="p-4">Domain Routing</th>
                  <th className="p-4">Container Details</th>
                  <th className="p-4">Created At</th>
                  <th className="p-4">Status</th>
                  <th className="p-4 pr-6 text-right">Lifecycle Management</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-900/60 text-sm">
                {filteredDeployments.map((deploy) => {
                  const isLoading = actionLoadingIds[deploy._id];
                  const isDeleted = deploy.status === 'DELETED';
                  const isRunning = deploy.status === 'RUNNING' || deploy.status === 'COMPLETED';
                  const isStopped = deploy.status === 'STOPPED';
                  const isFailed = deploy.status === 'FAILED';
                  const isPending = deploy.status === 'PENDING';

                  return (
                    <tr key={deploy._id} className="hover:bg-slate-950/20 transition-colors group">
                      
                      <td className="p-4 pl-6">
                        <div className="flex items-center gap-3">
                          <div className={`p-2 rounded-lg ${
                            deploy.status === 'COMPLETED' || deploy.status === 'RUNNING' ? 'bg-emerald-500/10 text-emerald-400' :
                            deploy.status === 'FAILED' ? 'bg-rose-500/10 text-rose-400' : 
                            deploy.status === 'STOPPED' ? 'bg-amber-500/10 text-amber-400' : 'bg-slate-500/10 text-slate-400'
                          }`}>
                            <Server className="w-4 h-4" />
                          </div>
                          <div>
                            <h4 className="font-semibold text-slate-200">{deploy.clientName}</h4>
                            <p className="text-xs text-slate-500 font-mono mt-0.5">{deploy.image}</p>
                          </div>
                        </div>
                      </td>

                      <td className="p-4">
                        <span className="text-slate-300 font-mono text-xs">{deploy.domain}</span>
                      </td>

                      <td className="p-4">
                        <div className="flex items-center gap-1.5 text-xs text-slate-400 font-mono">
                          <span>{deploy._id.substring(0, 8)}...</span>
                          <button 
                            onClick={(e) => handleCopyId(e, deploy._id)}
                            className="text-slate-600 hover:text-slate-300 transition-colors p-1"
                            title="Copy deployment ID"
                          >
                            {copiedId === deploy._id ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
                          </button>
                        </div>
                      </td>

                      <td className="p-4 text-xs text-slate-500 font-mono">
                        {new Date(deploy.createdAt).toLocaleString()}
                      </td>

                      <td className="p-4">
                        <span className={`px-2.5 py-1 rounded-full text-[10px] font-bold border tracking-wider flex items-center gap-1.5 w-fit ${getStatusBadgeStyle(deploy.status)}`}>
                          <StatusIcon status={deploy.status} />
                          {deploy.status}
                        </span>
                      </td>

                      <td className="p-4 pr-6 text-right">
                        <div className="flex items-center justify-end gap-2">
                          
                          <button
                            onClick={() => setViewingLogsDeployment(deploy)}
                            className="p-1.5 bg-slate-950 hover:bg-slate-900 border border-slate-900 rounded-lg text-slate-400 hover:text-white transition-colors"
                            title="View Instance Logs"
                          >
                            <Terminal className="w-3.5 h-3.5" />
                          </button>

                          {isLoading ? (
                            <div className="flex items-center gap-1.5 px-3 py-1 bg-slate-900 border border-slate-800 rounded-lg text-[10px] text-slate-400 font-mono">
                              <RefreshCw className="w-3 h-3 animate-spin text-blue-400" />
                              <span>Processing...</span>
                            </div>
                          ) : isFailed ? (
                            <button
                              onClick={() => handleRetry(deploy._id)}
                              className="px-2.5 py-1 bg-slate-900 hover:bg-slate-850 text-xs font-semibold rounded-lg border border-slate-800 text-slate-300 hover:text-white transition-all flex items-center gap-1"
                            >
                              <RefreshCw className="w-3 h-3" />
                              <span>Retry</span>
                            </button>
                          ) : (
                            <div className="flex items-center gap-1">
                              <button
                                onClick={() => handleStart(deploy._id)}
                                disabled={isRunning || isDeleted || isPending}
                                className="p-1.5 bg-slate-950 hover:bg-blue-950/20 border border-slate-900 hover:border-blue-900/40 rounded-lg text-slate-500 hover:text-blue-400 transition-all disabled:opacity-30 disabled:hover:bg-transparent disabled:hover:border-slate-900 disabled:hover:text-slate-500"
                                title="Start Container"
                              >
                                <Play className="w-3.5 h-3.5" />
                              </button>

                              <button
                                onClick={() => handleStop(deploy._id)}
                                disabled={isStopped || isDeleted || isPending}
                                className="p-1.5 bg-slate-950 hover:bg-amber-950/20 border border-slate-900 hover:border-amber-900/40 rounded-lg text-slate-500 hover:text-amber-400 transition-all disabled:opacity-30 disabled:hover:bg-transparent disabled:hover:border-slate-900 disabled:hover:text-slate-500"
                                title="Stop Container"
                              >
                                <Square className="w-3.5 h-3.5" />
                              </button>

                              <button
                                onClick={() => handleDeleteClick(deploy)}
                                disabled={isDeleted || isPending}
                                className="p-1.5 bg-slate-950 hover:bg-rose-950/20 border border-slate-900 hover:border-rose-900/40 rounded-lg text-slate-500 hover:text-rose-450 transition-all disabled:opacity-30 disabled:hover:bg-transparent disabled:hover:border-slate-900 disabled:hover:text-slate-500"
                                title="Delete Deployment"
                              >
                                <Trash2 className="w-3.5 h-3.5" />
                              </button>
                            </div>
                          )}
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {deleteConfirmDeployment && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm animate-fade-in">
          <div className="bg-[#0b0e14] border border-slate-900 rounded-2xl max-w-md w-full p-6 shadow-2xl relative">
            <button 
              onClick={() => setDeleteConfirmDeployment(null)}
              className="absolute top-4 right-4 text-slate-500 hover:text-white"
            >
              <X className="w-4 h-4" />
            </button>
            <div className="flex items-center gap-3 text-rose-500 mb-4">
              <div className="bg-rose-500/10 p-2 rounded-xl">
                <AlertTriangle className="w-6 h-6" />
              </div>
              <h3 className="text-lg font-bold text-slate-200">Confirm Forced Purge</h3>
            </div>
            <p className="text-xs text-slate-400 leading-relaxed font-mono mb-6">
              You are about to force-remove container <span className="text-slate-200 font-bold">"{deleteConfirmDeployment.clientName}-app"</span> from Docker and label the record as <span className="text-rose-400 font-semibold">DELETED</span>. This action is irreversible.
            </p>
            <div className="flex items-center justify-end gap-3 font-semibold text-xs">
              <button 
                onClick={() => setDeleteConfirmDeployment(null)}
                className="px-4 py-2 bg-slate-900 hover:bg-slate-850 rounded-xl text-slate-400 transition-colors border border-slate-800"
              >
                Cancel
              </button>
              <button 
                onClick={handleDeleteConfirm}
                className="px-4 py-2 bg-rose-600 hover:bg-rose-500 text-white rounded-xl shadow-lg shadow-rose-500/10 transition-colors"
              >
                Confirm Delete
              </button>
            </div>
          </div>
        </div>
      )}

      {viewingLogsDeployment && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm animate-fade-in">
          <div className="bg-[#0b0e14] border border-slate-900 rounded-2xl max-w-3xl w-full p-6 shadow-2xl relative flex flex-col h-[80vh]">
            <div className="flex items-center justify-between pb-4 border-b border-slate-900 mb-4">
              <div>
                <h3 className="text-sm font-bold text-slate-100 flex items-center gap-2">
                  <Terminal className="w-4 h-4 text-blue-400" />
                  Historical Terminal Logs: {viewingLogsDeployment.clientName}
                </h3>
                <p className="text-[11px] text-slate-500 mt-0.5">Instance ID: {viewingLogsDeployment._id}</p>
              </div>
              <button 
                onClick={() => setViewingLogsDeployment(null)}
                className="text-slate-500 hover:text-white p-1 bg-slate-950 border border-slate-900 rounded-lg"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="flex-1 overflow-y-auto bg-black/75 border border-black rounded-xl p-4 font-mono text-xs leading-relaxed select-text shadow-inner">
              {viewingLogsDeployment.logs && viewingLogsDeployment.logs.length > 0 ? (
                <div className="space-y-2">
                  {viewingLogsDeployment.logs.map((log, index) => {
                    const timestampMatch = log.match(/^\[(.*?)\] (.*)$/);
                    let displayTime = '';
                    let text = log;
                    if (timestampMatch) {
                      displayTime = timestampMatch[1];
                      text = timestampMatch[2];
                    }

                    let textClass = 'text-slate-350';
                    if (text.includes('FAILED') || text.includes('ERROR') || text.includes('failed')) {
                      textClass = 'text-rose-400 font-semibold';
                    } else if (text.includes('successfully') || text.includes('succeeded') || text.includes('completed')) {
                      textClass = 'text-emerald-450 font-semibold';
                    } else if (text.includes('Deploying') || text.includes('Pulling') || text.includes('Starting')) {
                      textClass = 'text-blue-450';
                    }

                    return (
                      <div key={index} className="flex items-start gap-2.5 pb-1 border-b border-slate-950/10">
                        {displayTime && <span className="text-slate-600 select-none">[{displayTime}]</span>}
                        <span className="text-slate-500 select-none">&gt;</span>
                        <span className={textClass}>{text}</span>
                      </div>
                    );
                  })}
                </div>
              ) : (
                <div className="text-slate-600 h-full flex items-center justify-center italic">
                  No logs recorded for this deployment instance.
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
export default Deployments;
