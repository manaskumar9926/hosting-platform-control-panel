import React, { useEffect, useRef } from 'react';
import { Loader } from './Loader';
import { Clock, RefreshCw, CheckCircle2, XCircle, Terminal, HelpCircle } from 'lucide-react';

export const StatusCard = ({ status, logs, isPolling }) => {
  const logsEndRef = useRef(null);

  useEffect(() => {
    if (logsEndRef.current) {
      logsEndRef.current.scrollIntoView({ behavior: 'smooth' });
    }
  }, [logs]);

  if (!status) return null;

  const StatusIcon = () => {
    switch (status) {
      case 'PENDING':
        return <Clock className="w-5 h-5 text-amber-400 animate-pulse" />;
      case 'RUNNING':
        return <RefreshCw className="w-5 h-5 text-blue-400 animate-spin" />;
      case 'COMPLETED':
        return <CheckCircle2 className="w-5 h-5 text-emerald-400" />;
      case 'FAILED':
        return <XCircle className="w-5 h-5 text-rose-400" />;
      default:
        return <HelpCircle className="w-5 h-5 text-slate-400" />;
    }
  };

  const getStatusBadgeStyle = () => {
    switch (status) {
      case 'PENDING':
        return 'bg-amber-950/40 text-amber-300 border-amber-900/60 animate-pulse';
      case 'RUNNING':
        return 'bg-blue-950/40 text-blue-300 border-blue-900/60 ring-1 ring-blue-800/30';
      case 'COMPLETED':
        return 'bg-emerald-950/40 text-emerald-300 border-emerald-900/60';
      case 'FAILED':
        return 'bg-rose-950/40 text-rose-300 border-rose-900/60';
      default:
        return 'bg-slate-900/40 text-slate-300 border-slate-800';
    }
  };

  // Get step index for timeline
  const getTimelineStep = () => {
    if (status === 'PENDING') return 0;
    if (status === 'RUNNING') return 1;
    return 2; // COMPLETED or FAILED
  };

  const step = getTimelineStep();

  return (
    <div className="bg-slate-900/60 border border-slate-800/80 rounded-2xl p-6 backdrop-blur-md shadow-2xl flex flex-col h-full min-h-[500px] max-h-[620px] transition-all duration-300 hover:border-slate-700/60">

      <div className="flex items-center justify-between mb-6 pb-4 border-b border-slate-800/60">
        <div>
          <h3 className="text-md font-bold text-slate-100 flex items-center gap-2">
            <Terminal className="w-4 h-4 text-blue-400" />
            Live Deployment Console
          </h3>
          <p className="text-xs text-slate-400 mt-0.5">Real-time compilation and server feedback</p>
        </div>
        <span className={`px-3 py-1.5 rounded-full text-xs font-semibold border flex items-center gap-1.5 tracking-wider transition-all duration-300 ${getStatusBadgeStyle()}`}>
          <StatusIcon />
          {status}
        </span>
      </div>

      <div className="mb-6">
        <div className="flex items-center justify-between text-xs text-slate-400 font-semibold mb-2 px-1">
          <span className={step >= 0 ? 'text-amber-400 font-bold' : ''}>1. Queue Pending</span>
          <span className={step >= 1 ? 'text-blue-400 font-bold' : ''}>2. Deploy Container</span>
          <span className={status === 'COMPLETED' ? 'text-emerald-400 font-bold' : status === 'FAILED' ? 'text-rose-400 font-bold' : ''}>
            3. Finalized
          </span>
        </div>
        <div className="h-1.5 w-full bg-slate-950 rounded-full overflow-hidden flex gap-1">
          <div className={`h-full flex-1 transition-all duration-500 ${step >= 0 ? 'bg-amber-500' : 'bg-slate-800'}`}></div>
          <div className={`h-full flex-1 transition-all duration-500 ${step >= 1 ? 'bg-blue-500' : 'bg-slate-800'}`}></div>
          <div className={`h-full flex-1 transition-all duration-500 ${status === 'COMPLETED' ? 'bg-emerald-500' : status === 'FAILED' ? 'bg-rose-500' : 'bg-slate-800'
            }`}></div>
        </div>
      </div>

      <div className="flex-1 overflow-y-auto bg-black/60 border border-black/80 rounded-xl p-4 font-mono text-xs leading-relaxed select-text shadow-inner flex flex-col justify-between">
        {logs && logs.length > 0 ? (
          <div className="space-y-2">
            {logs.map((log, index) => {
              // Format logs with timestamp and style
              const timestampMatch = log.match(/^\[(.*?)\] (.*)$/);
              if (timestampMatch) {
                const [, time, text] = timestampMatch;
                const formattedTime = new Date(time).toLocaleTimeString();

                let textClass = 'text-slate-300';
                if (text.includes('FAILED') || text.includes('ERROR') || text.includes('failed')) {
                  textClass = 'text-rose-400 font-semibold';
                } else if (text.includes('successfully') || text.includes('succeeded') || text.includes('completed')) {
                  textClass = 'text-emerald-400 font-semibold';
                } else if (text.includes('Deploying') || text.includes('Pulling') || text.includes('Starting')) {
                  textClass = 'text-blue-400';
                }

                return (
                  <div key={index} className="flex items-start gap-2.5 pb-1.5 border-b border-slate-950/20 last:border-0 last:pb-0">
                    <span className="text-slate-600 select-none">[{formattedTime}]</span>
                    <span className="text-slate-500 select-none">&gt;</span>
                    <span className={textClass}>{text}</span>
                  </div>
                );
              }

              return (
                <div key={index} className="flex items-start gap-2.5 text-slate-300">
                  <span className="text-slate-500 select-none">&gt;</span>
                  <span>{log}</span>
                </div>
              );
            })}
            <div ref={logsEndRef} />
          </div>
        ) : (
          <div className="text-slate-600 h-full flex flex-col items-center justify-center italic gap-2 py-10">
            {isPolling ? (
              <>
                <Loader className="w-5 h-5" variant="blue" />
                <span>Synchronizing pipeline environment logs...</span>
              </>
            ) : (
              <span>Pipeline standby. Waiting for action.</span>
            )}
          </div>
        )}
      </div>
    </div>
  );
};
