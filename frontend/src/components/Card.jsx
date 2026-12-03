import React from 'react';

export default function Card({ title, subtitle, value, valueColor = 'text-slate-900', badge, children, className = '' }) {
  return (
    <div className={`bg-white p-5 rounded-xl border border-slate-200 shadow-xs space-y-2 ${className}`}>
      {title && (
        <div className="flex items-center justify-between">
          <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wide">{title}</span>
          {badge && (
            <span className="bg-emerald-100 text-emerald-800 text-[10px] font-bold px-2 py-0.5 rounded">
              {badge}
            </span>
          )}
        </div>
      )}
      {value && <p className={`text-2xl font-extrabold ${valueColor}`}>{value}</p>}
      {subtitle && <p className="text-xs text-slate-500">{subtitle}</p>}
      {children}
    </div>
  );
}
