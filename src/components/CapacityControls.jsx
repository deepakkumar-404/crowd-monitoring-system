import React from 'react';

export function CapacityControls({ maxCapacity, onChangeMaxCapacity, onReset, compact = false }) {
  const handleSliderChange = (e) => {
    const value = Number(e.target.value);
    if (!Number.isNaN(value)) {
      onChangeMaxCapacity(value);
    }
  };

  const handleInputChange = (e) => {
    const raw = e.target.value;
    if (raw === '') {
      onChangeMaxCapacity(0);
      return;
    }
    const value = Number(raw);
    if (!Number.isNaN(value)) {
      onChangeMaxCapacity(Math.max(0, value));
    }
  };

  return (
    <div className="space-y-4">
      {!compact && (
        <div>
          <p className="text-[11px] uppercase tracking-wide text-slate-400 mb-1.5">
            Capacity Controls
          </p>
          <p className="text-xs text-slate-500">
            Adjust the allowed number of people in the monitored area.
          </p>
        </div>
      )}

      <div className="glass-card rounded-2xl p-4 space-y-4 shadow-glass">
        <div>
          <div className="flex items-center justify-between mb-1.5">
            <label className="text-xs font-semibold tracking-wide text-slate-100">
              Maximum Capacity
            </label>
            <span className="rounded-full border border-slate-600/50 bg-slate-800/60 px-2 py-0.5 text-[11px] text-slate-300">
              {maxCapacity} people
            </span>
          </div>
          <input
            type="range"
            min={0}
            max={200}
            value={maxCapacity}
            onChange={handleSliderChange}
            className="w-full accent-cyan-400"
          />
        </div>

        <div className="flex items-center gap-2">
          <div className="flex-1">
            <label className="block text-[11px] uppercase tracking-wide text-slate-400 mb-1">
              Manual Input
            </label>
            <div className="relative">
              <input
                type="number"
                min={0}
                value={maxCapacity}
                onChange={handleInputChange}
                className="w-full rounded-xl border border-slate-700/70 bg-slate-950/60 px-3 py-2 text-sm text-slate-100 outline-none transition-all focus:ring-2 focus:ring-cyan-400/35 focus:border-cyan-400/45"
              />
              <span className="pointer-events-none absolute inset-y-0 right-3 flex items-center text-[10px] text-slate-500">
                people
              </span>
            </div>
          </div>
        </div>

        <button
          onClick={onReset}
          className="inline-flex w-full items-center justify-center gap-1.5 rounded-xl border border-red-400/45 bg-gradient-to-r from-red-500/20 to-rose-500/15 px-3 py-2 text-xs font-semibold text-red-100 hover:from-red-500/30 hover:to-rose-500/25 transition-colors"
        >
          <span className="h-1.5 w-1.5 rounded-full bg-red-400 shadow-[0_0_8px_rgba(248,113,113,0.9)]" />
          Reset System
        </button>
      </div>

      {!compact && (
        <div className="glass-card rounded-2xl p-3 text-[11px] text-slate-300/80 space-y-1.5">
          <p className="font-medium text-slate-300">Usage tips</p>
          <ul className="list-disc list-inside space-y-0.5">
            <li>Match the capacity with the physical area size.</li>
            <li>Use lower capacity for narrow corridors and exits.</li>
            <li>Monitor WARNING/DANGER states for evacuation planning.</li>
          </ul>
        </div>
      )}
    </div>
  );
}

