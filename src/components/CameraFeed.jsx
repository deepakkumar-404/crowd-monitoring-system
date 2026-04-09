import React, { useState } from 'react';

export function CameraFeed() {
  const [error, setError] = useState('');

  return (
    <div className="glass-card overflow-hidden rounded-2xl shadow-glass">
      <div className="flex items-center justify-between border-b border-slate-700/50 px-4 py-3">
        <div>
          <h2 className="text-sm font-semibold text-slate-100">Live Camera Feed</h2>
          <p className="text-xs text-slate-300/80">Real-time person detection + crowd counting.</p>
        </div>
        <div className="flex items-center gap-2">
          <span className="inline-flex h-2.5 w-2.5 rounded-full bg-cyan-300 shadow-[0_0_14px_rgba(34,211,238,0.95)]" />
          <span className="text-[11px] uppercase tracking-[0.12em] text-slate-300">Streaming</span>
        </div>
      </div>

      <div className="relative aspect-video flex items-center justify-center bg-gradient-to-br from-slate-900 via-slate-950 to-slate-900">
        <img
          src="http://127.0.0.1:8001/api/video"
          alt="Crowd monitoring video feed"
          className="w-full h-full object-cover"
          onError={() => setError('Video feed is not available (backend camera may be blocked).')}
        />

        {error && (
          <div className="absolute inset-0 flex items-center justify-center bg-slate-950/70 backdrop-blur-md">
            <p className="text-xs text-red-400 max-w-xs text-center">{error}</p>
          </div>
        )}

        <div className="absolute inset-x-3 bottom-3 flex justify-between rounded-lg bg-slate-950/40 px-2.5 py-1 text-[10px] text-slate-300 backdrop-blur-sm">
          <span>Camera 01 • Front Entrance</span>
          <span>{new Date().toLocaleString()}</span>
        </div>
      </div>
    </div>
  );
}

