import React, { useState } from 'react';
import { Loader } from './Loader';
import { ErrorMessage } from './ErrorMessage';
import { deploymentApi } from '../api/deploymentApi';
import { Server, Globe, Package, Zap } from 'lucide-react';

export const DeploymentForm = ({ onDeployStart }) => {
  const [formData, setFormData] = useState({
    clientName: '',
    domain: '',
    image: ''
  });
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState(null);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setIsSubmitting(true);
    setError(null);

    try {
      const response = await deploymentApi.createDeployment(formData);
      if (response.success && response.data?._id) {
        onDeployStart(response.data._id);
        setFormData({ clientName: '', domain: '', image: '' });
      } else {
        setError(response.message || 'Failed to start deployment');
      }
    } catch (err) {
      console.error(err);
      const apiErr = err.response?.data?.message || err.message || 'An error occurred';
      setError(apiErr);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="relative group overflow-hidden bg-slate-900/60 border border-slate-800/80 rounded-2xl p-6 backdrop-blur-md shadow-2xl transition-all duration-300 hover:border-blue-500/40 hover:shadow-blue-950/10">
      <div className="absolute -top-40 -right-40 w-80 h-80 bg-blue-500/5 rounded-full blur-3xl pointer-events-none group-hover:bg-blue-500/10 transition-all duration-500"></div>

      <div className="flex items-center gap-2 mb-6">
        <div className="bg-blue-500/10 p-2.5 rounded-xl border border-blue-500/20 text-blue-400">
          <Zap className="w-5 h-5 animate-pulse" />
        </div>
        <div>
          <h2 className="text-lg font-bold text-slate-100">Launch Project</h2>
          <p className="text-xs text-slate-400">Deploy containers dynamically to cloud infrastructure</p>
        </div>
      </div>

      <form onSubmit={handleSubmit} className="space-y-5">
        <div>
          <label htmlFor="clientName" className="block text-xs font-semibold uppercase tracking-wider text-slate-400 mb-1.5 flex items-center gap-1.5">
            <Server className="w-3.5 h-3.5 text-blue-400" />
            Client / Project Name
          </label>
          <div className="relative">
            <input
              type="text"
              id="clientName"
              name="clientName"
              required
              placeholder="e.g. acme-web-service"
              value={formData.clientName}
              onChange={handleChange}
              disabled={isSubmitting}
              className="w-full bg-black/40 border border-slate-800 rounded-xl px-4 py-3 text-sm text-slate-200 placeholder-slate-500 focus:outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500/40 transition-all duration-300 disabled:opacity-50"
            />
          </div>
        </div>

        <div>
          <label htmlFor="domain" className="block text-xs font-semibold uppercase tracking-wider text-slate-400 mb-1.5 flex items-center gap-1.5">
            <Globe className="w-3.5 h-3.5 text-blue-400" />
            Domain Host
          </label>
          <div className="relative">
            <input
              type="text"
              id="domain"
              name="domain"
              required
              placeholder="e.g. acme.com"
              value={formData.domain}
              onChange={handleChange}
              disabled={isSubmitting}
              className="w-full bg-black/40 border border-slate-800 rounded-xl px-4 py-3 text-sm text-slate-200 placeholder-slate-500 focus:outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500/40 transition-all duration-300 disabled:opacity-50"
            />
          </div>
        </div>

        <div>
          <label htmlFor="image" className="block text-xs font-semibold uppercase tracking-wider text-slate-400 mb-1.5 flex items-center gap-1.5">
            <Package className="w-3.5 h-3.5 text-blue-400" />
            Docker Image Source
          </label>
          <div className="relative">
            <input
              type="text"
              id="image"
              name="image"
              required
              placeholder="e.g. nginx:alpine"
              value={formData.image}
              onChange={handleChange}
              disabled={isSubmitting}
              className="w-full bg-black/40 border border-slate-800 rounded-xl px-4 py-3 text-sm text-slate-200 placeholder-slate-500 focus:outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500/40 transition-all duration-300 disabled:opacity-50"
            />
          </div>
        </div>

        {error && (
          <ErrorMessage 
            message={error} 
            onClose={() => setError(null)} 
          />
        )}

        <button
          type="submit"
          disabled={isSubmitting}
          className="relative w-full overflow-hidden bg-blue-600 hover:bg-blue-500 active:bg-blue-700 text-white text-sm font-semibold py-3 px-4 rounded-xl transition-all duration-300 flex items-center justify-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed shadow-lg shadow-blue-500/25 border border-blue-400/20 group-hover:scale-[1.01]"
        >
          {isSubmitting ? (
            <>
              <Loader className="w-4 h-4" variant="white" />
              <span>Orchestrating Deployment...</span>
            </>
          ) : (
            <>
              <span>Deploy Application</span>
              <Zap className="w-4 h-4 text-blue-200 group-hover:translate-x-0.5 transition-transform" />
            </>
          )}
        </button>
      </form>
    </div>
  );
};
