import React from 'react';
import { Link } from 'react-router-dom';
import { Terminal, ArrowLeft } from 'lucide-react';

export const NotFound = () => {
  return (
    <div className="min-h-[70vh] flex flex-col items-center justify-center text-center px-6">
      <div className="bg-slate-950 border border-slate-900 rounded-2xl p-8 max-w-md shadow-2xl relative">
        <div className="absolute inset-0 bg-blue-500/5 rounded-2xl blur-xl pointer-events-none"></div>

        <Terminal className="w-16 h-16 text-rose-500 mx-auto mb-4 animate-pulse" />
        <h2 className="text-4xl font-extrabold font-mono text-slate-100 mb-2">404</h2>
        <h3 className="text-md font-bold text-slate-300 mb-4 font-mono">SEGMENTATION FAULT</h3>
        <p className="text-xs text-slate-500 leading-relaxed font-mono mb-6">
          The requested system address could not be mapped to any route in the central routing table.
        </p>
        <Link 
          to="/"
          className="inline-flex items-center gap-2 px-5 py-2.5 bg-blue-600 hover:bg-blue-500 text-white rounded-xl text-xs font-semibold shadow-lg shadow-blue-500/20 border border-blue-400/25 transition-all"
        >
          <ArrowLeft className="w-3.5 h-3.5" />
          <span>Return to Terminal</span>
        </Link>
      </div>
    </div>
  );
};
export default NotFound;
