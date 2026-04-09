import React from 'react';

const STATUS_COLORS = {
  safe: 'bg-safe/15 text-emerald-200 border-emerald-400/35 shadow-[0_8px_24px_rgba(34,197,94,0.15)]',
  warning: 'bg-warning/15 text-amber-100 border-amber-300/40 shadow-[0_8px_24px_rgba(250,204,21,0.16)]',
  danger: 'bg-danger/15 text-red-100 border-red-300/35 shadow-[0_8px_24px_rgba(239,68,68,0.2)]'
};

const DOT_COLORS = {
  safe: 'bg-safe shadow-[0_0_14px_rgba(34,197,94,0.9)]',
  warning: 'bg-warning shadow-[0_0_14px_rgba(250,204,21,0.9)]',
  danger: 'bg-danger shadow-[0_0_14px_rgba(248,113,113,0.9)]'
};

export function StatusIndicator({ status }) {
  const level = status.level || 'safe';
  const label = status.label || 'SAFE';

  return (
    <div
      className={`inline-flex items-center gap-2 rounded-full border px-3.5 py-1.5 text-xs font-semibold tracking-wide backdrop-blur-xl ${STATUS_COLORS[level]}`}
    >
      <span className={`h-2.5 w-2.5 rounded-full ${DOT_COLORS[level]}`} />
      <span className="tracking-wide">{label}</span>
    </div>
  );
}

