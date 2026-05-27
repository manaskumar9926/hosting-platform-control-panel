import React from 'react';
import { BookOpen, Terminal, Cpu, Database, RefreshCw } from 'lucide-react';

export const Documentation = () => {
  const sections = [
    {
      title: 'Architecture Overview',
      icon: Cpu,
      desc: 'The project is engineered around the Controller-Service-Repository pattern. Express handles routes and request handling, Mongoose interacts with MongoDB, while background tasks are cleanly separated from primary threads using BullMQ queues.'
    },
    {
      title: 'BullMQ Queue Workflow',
      icon: RefreshCw,
      desc: 'To prevent clogging of Node request handlers, long-running deployments are offloaded. A job object with deployment attributes is pushed to a Redis queue. A dedicated background worker pulls these jobs synchronously, updating progress states at each step.'
    },
    {
      title: 'Docker Orchestration Flow',
      icon: Terminal,
      desc: 'The worker utilizes a shell command executor to trigger Docker. It: 1. Checks daemon health. 2. Purges conflicting name instances. 3. Runs "docker pull" to fetch the target image. 4. Launches a detached container "docker run -d", capturing the container ID.'
    },
    {
      title: 'MongoDB Schema',
      icon: Database,
      desc: 'The Schema captures critical attributes (clientName, domain, image) alongside a progressive log stack array and status flags (PENDING, RUNNING, COMPLETED, FAILED).'
    }
  ];

  return (
    <div className="space-y-8 max-w-4xl">
      <div>
        <h2 className="text-2xl font-bold text-white tracking-tight font-sans">Platform Documentation</h2>
        <p className="text-sm text-slate-400">Deep-dive into the architectural mechanics of the Orbit deployment engine.</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {sections.map((sec) => (
          <div key={sec.title} className="bg-[#0a0d16] border border-slate-900 rounded-2xl p-6 space-y-4">
            <div className="flex items-center gap-3">
              <div className="bg-blue-500/10 p-2.5 rounded-xl border border-blue-500/20 text-blue-400">
                <sec.icon className="w-5 h-5" />
              </div>
              <h4 className="font-bold text-slate-200">{sec.title}</h4>
            </div>
            <p className="text-xs text-slate-400 leading-relaxed font-mono">{sec.desc}</p>
          </div>
        ))}
      </div>

      <div className="bg-[#0a0d16] border border-slate-900 rounded-2xl p-6 space-y-4">
        <h3 className="font-bold text-slate-100 flex items-center gap-2">
          <BookOpen className="w-4 h-4 text-blue-500" />
          API Integration Routes
        </h3>
        <div className="space-y-3 font-mono text-xs">
          <div className="bg-black/40 border border-slate-950 rounded-xl p-3.5 flex flex-col md:flex-row md:items-center justify-between gap-2">
            <div>
              <span className="px-2 py-0.5 bg-blue-950 text-blue-300 rounded border border-blue-900 mr-2 font-bold uppercase">POST</span>
              <span className="text-slate-300">/api/deployments/deploy</span>
            </div>
            <span className="text-slate-500">Submit a deployment job</span>
          </div>

          <div className="bg-black/40 border border-slate-950 rounded-xl p-3.5 flex flex-col md:flex-row md:items-center justify-between gap-2">
            <div>
              <span className="px-2 py-0.5 bg-emerald-950 text-emerald-300 rounded border border-emerald-900 mr-2 font-bold uppercase">GET</span>
              <span className="text-slate-300">/api/deployments/status/:id</span>
            </div>
            <span className="text-slate-500">Query live logs and status</span>
          </div>

          <div className="bg-black/40 border border-slate-950 rounded-xl p-3.5 flex flex-col md:flex-row md:items-center justify-between gap-2">
            <div>
              <span className="px-2 py-0.5 bg-emerald-950 text-emerald-300 rounded border border-emerald-900 mr-2 font-bold uppercase">GET</span>
              <span className="text-slate-300">/api/deployments</span>
            </div>
            <span className="text-slate-500">Fetch all deployment histories</span>
          </div>

          <div className="bg-black/40 border border-slate-950 rounded-xl p-3.5 flex flex-col md:flex-row md:items-center justify-between gap-2">
            <div>
              <span className="px-2 py-0.5 bg-blue-950 text-blue-300 rounded border border-blue-900 mr-2 font-bold uppercase">POST</span>
              <span className="text-slate-300">/api/deployments/status/:id/retry</span>
            </div>
            <span className="text-slate-500">Re-queue a failed deployment</span>
          </div>
        </div>
      </div>
    </div>
  );
};
