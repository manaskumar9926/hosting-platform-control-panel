import React from 'react';

export const Loader = ({ className = 'w-5 h-5', variant = 'blue' }) => {
  const colorMap = {
    blue: 'border-blue-500',
    green: 'border-emerald-500',
    yellow: 'border-amber-500',
    red: 'border-rose-500',
    white: 'border-white'
  };

  const borderColor = colorMap[variant] || 'border-blue-500';

  return (
    <div className={`relative flex items-center justify-center ${className}`}>
      <div className={`absolute w-full h-full rounded-full border-2 border-slate-800 border-t-2 ${borderColor} animate-spin`}></div>
      <div className="w-1.5 h-1.5 rounded-full bg-slate-100 animate-pulse"></div>
    </div>
  );
};
