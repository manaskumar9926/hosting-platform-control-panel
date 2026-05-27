import React from 'react';
import { AlertTriangle, X } from 'lucide-react';

export const ErrorMessage = ({ message, onClose }) => {
  if (!message) return null;

  return (
    <div className="flex items-start gap-3 bg-red-950/40 text-red-200 p-4 rounded-xl border border-red-900/50 backdrop-blur-md shadow-lg shadow-red-950/20 text-sm animate-in fade-in slide-in-from-top-2 duration-300">
      <AlertTriangle className="w-5 h-5 text-red-400 shrink-0 mt-0.5" />
      <div className="flex-1">
        <h4 className="font-semibold text-red-300 mb-0.5">Deployment Interrupted</h4>
        <p className="text-red-200/90 leading-relaxed font-mono text-xs">{message}</p>
      </div>
      {onClose && (
        <button 
          onClick={onClose} 
          className="text-red-400 hover:text-red-200 transition-colors p-1 rounded-lg hover:bg-red-900/30"
        >
          <X className="w-4 h-4" />
        </button>
      )}
    </div>
  );
};
