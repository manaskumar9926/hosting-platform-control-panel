import React, { useState } from 'react';
import { NavLink, Outlet } from 'react-router-dom';
import { 
  LayoutDashboard, Layers, Settings, BookOpen, Server, Menu, X, Activity, HardDrive 
} from 'lucide-react';

export const Layout = () => {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const navigation = [
    { name: 'Dashboard', to: '/', icon: LayoutDashboard },
    { name: 'Deployments', to: '/deployments', icon: Layers },
    { name: 'Settings', to: '/settings', icon: Settings },
    { name: 'Documentation', to: '/docs', icon: BookOpen }
  ];

  const activeStyle = ({ isActive }) => {
    return `w-full flex items-center gap-3 px-4 py-3 text-sm font-semibold rounded-xl border transition-all ${
      isActive 
        ? 'bg-blue-600/10 text-blue-400 border-blue-500/30 shadow-lg shadow-blue-950/20' 
        : 'text-slate-400 hover:text-slate-200 hover:bg-slate-900/60 border-transparent'
    }`;
  };

  return (
    <div className="min-h-screen bg-[#07090e] text-slate-100 flex flex-col md:flex-row font-sans">
      
      <aside className="hidden md:flex w-64 bg-[#0a0d16] border-r border-slate-900 flex-col shrink-0 sticky top-0 h-screen">
        <div className="p-6 border-b border-slate-900 flex items-center gap-3">
          <div className="bg-gradient-to-tr from-blue-600 to-indigo-600 p-2.5 rounded-xl shadow-lg shadow-blue-500/20">
            <Server className="w-5 h-5 text-white" />
          </div>
          <div>
            <h1 className="font-bold text-sm tracking-tight text-white">ORBIT DEPLOY</h1>
            <p className="text-[10px] text-blue-400 font-semibold tracking-widest uppercase">DevOps Engine</p>
          </div>
        </div>

        <nav className="flex-1 p-4 space-y-1.5 overflow-y-auto">
          {navigation.map((item) => (
            <NavLink key={item.name} to={item.to} className={activeStyle}>
              <item.icon className="w-4 h-4" />
              <span>{item.name}</span>
            </NavLink>
          ))}
        </nav>

        <div className="p-4 border-t border-slate-900 text-xs text-slate-500 flex items-center justify-between">
          <span>Engine v1.0.0</span>
          <span className="flex items-center gap-1.5 text-emerald-400 font-semibold">
            <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-ping"></span>
            Online
          </span>
        </div>
      </aside>

      <header className="md:hidden h-16 bg-[#0a0d16] border-b border-slate-900 flex items-center justify-between px-6 sticky top-0 z-20">
        <div className="flex items-center gap-2">
          <Server className="w-5 h-5 text-blue-500" />
          <span className="font-bold text-sm text-white">ORBIT DEPLOY</span>
        </div>
        <button 
          onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
          className="text-slate-400 hover:text-white focus:outline-none p-1"
        >
          {mobileMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
        </button>
      </header>

      {mobileMenuOpen && (
        <div className="md:hidden fixed inset-0 z-10 bg-black/60 backdrop-blur-sm" onClick={() => setMobileMenuOpen(false)}>
          <aside className="w-64 bg-[#0a0d16] h-full border-r border-slate-900 flex flex-col p-4 space-y-4" onClick={e => e.stopPropagation()}>
            <div className="flex items-center gap-3 pb-4 border-b border-slate-900">
              <Server className="w-5 h-5 text-blue-500" />
              <span className="font-bold text-sm text-white">ORBIT</span>
            </div>
            <nav className="space-y-1">
              {navigation.map((item) => (
                <NavLink 
                  key={item.name} 
                  to={item.to} 
                  className={activeStyle}
                  onClick={() => setMobileMenuOpen(false)}
                >
                  <item.icon className="w-4 h-4" />
                  <span>{item.name}</span>
                </NavLink>
              ))}
            </nav>
          </aside>
        </div>
      )}

      <div className="flex-1 flex flex-col min-w-0 min-h-screen">
        
        <header className="hidden md:flex h-16 bg-[#0a0d16]/80 border-b border-slate-900 items-center justify-between px-8 backdrop-blur-md sticky top-0 z-10">
          <div className="flex items-center gap-2">
            <Activity className="w-4 h-4 text-slate-500" />
            <span className="text-xs text-slate-400 font-semibold uppercase tracking-wider">Cluster: local-desktop</span>
          </div>
          <div className="flex items-center gap-3">
            <div className="bg-slate-900/60 px-3 py-1.5 rounded-xl border border-slate-800 text-xs font-semibold text-slate-300 flex items-center gap-2">
              <HardDrive className="w-3.5 h-3.5 text-blue-400" />
              <span>Docker Connected</span>
            </div>
          </div>
        </header>

        <main className="flex-1 p-6 md:p-8 overflow-y-auto animate-in fade-in duration-300">
          <Outlet />
        </main>
      </div>
    </div>
  );
};
