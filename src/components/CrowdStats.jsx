import React from 'react';

export function CrowdStats({ label, value, accentClass = '' }) {
  return (
    <div
      className="glass-card relative overflow-hidden rounded-2xl shadow-glass transition-all duration-300 hover:-translate-y-0.5 hover:border-slate-500/40"
    >
      <div
        className={`pointer-events-none absolute inset-0 bg-gradient-to-br ${accentClass} opacity-70`}
      />
      <div className="relative px-4 py-3.5">
        <p className="text-[11px] font-medium uppercase tracking-[0.14em] text-slate-300/80">
          {label}
        </p>
        <p className="mt-2 text-3xl font-semibold tabular-nums text-slate-50">
          {value}
        </p>
      </div>
    </div>
  );
}

