import React, { useEffect, useRef, useState } from 'react';
import { CameraFeed } from './components/CameraFeed';
import { CrowdStats } from './components/CrowdStats';
import { CapacityControls } from './components/CapacityControls';
import { StatusIndicator } from './components/StatusIndicator';

const mapBackendStatus = (backendStatus) => {
  switch ((backendStatus || "").toUpperCase()) {
    case 'SAFE':
      return { label: 'SAFE', level: 'safe' };
    case 'FULL':
      return { label: 'FULL', level: 'warning' }; // yellow
    case 'DANGER':
      return { label: 'DANGER', level: 'danger' };
    default:
      return { label: 'N/A', level: 'safe' };
  }
};
export default function App() {
  const [maxCapacity, setMaxCapacity] = useState(20);
  const [peopleCount, setPeopleCount] = useState(0);
  const [history, setHistory] = useState([]);

  const [status, setStatus] = useState({ label: 'N/A', level: 'safe' });
  const lastCountRef = useRef(null);

  useEffect(() => {
    const interval = setInterval(async () => {
      try {
        const res = await fetch('http://127.0.0.1:8001/api/status');
        const data = await res.json();

        const nextMax =
          typeof data.max_capacity === 'number' ? data.max_capacity : 20;
        const nextCount =
          typeof data.people_count === 'number' ? data.people_count : 0;
        const nextStatus = mapBackendStatus(data.status);

        setMaxCapacity(nextMax);
        setPeopleCount(nextCount);
        setStatus(nextStatus);

        // Only push to history when the count changes.
        if (lastCountRef.current !== nextCount) {
          lastCountRef.current = nextCount;
          setHistory((prev) => {
            const next = [...prev, { t: Date.now(), value: nextCount }];
            return next.slice(-60);
          });
        }
      } catch (e) {
        // Ignore temporarily; polling will recover.
      }
    }, 500);

    return () => clearInterval(interval);
  }, []);

  const handleReset = () => {
    fetch('/api/reset', { method: 'POST' }).catch(() => {});
    setPeopleCount(0);
    setHistory([]);
    lastCountRef.current = null;
  };

  const handleChangeMaxCapacity = (value) => {
    setMaxCapacity(value);
    fetch(`/api/capacity/${value}`, { method: 'POST' }).catch(() => {});
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-950 via-slate-900 to-slate-950 text-slate-50">
      <div className="fixed inset-0 pointer-events-none opacity-60">
        <div className="absolute -top-40 -left-40 h-96 w-96 rounded-full bg-emerald-500/10 blur-3xl" />
        <div className="absolute -bottom-40 -right-40 h-96 w-96 rounded-full bg-sky-500/10 blur-3xl" />
      </div>

      <div className="relative flex min-h-screen">
        {/* Sidebar */}
        <aside className="hidden lg:flex w-80 flex-col border-r border-slate-700/40 bg-slate-950/35 backdrop-blur-2xl shadow-glass">
          <div className="px-6 pt-6 pb-4 border-b border-slate-700/50">
            <h1 className="text-lg font-semibold tracking-tight text-slate-100">
              CrowdVision Dashboard
            </h1>
            <p className="mt-1 text-xs text-slate-300/80">
              Modern real-time people analytics.
            </p>
          </div>

          <div className="flex-1 px-6 py-6 space-y-6 overflow-y-auto">
            <CapacityControls
              maxCapacity={maxCapacity}
              onChangeMaxCapacity={handleChangeMaxCapacity}
              onReset={handleReset}
            />
          </div>

          <div className="px-6 py-4 border-t border-slate-700/50 text-xs text-slate-400">
            Designed for airports, malls &amp; smart buildings.
          </div>
        </aside>

        {/* Main */}
        <main className="flex-1 flex flex-col">
          {/* Top bar for mobile / overall header */}
          <header className="flex items-center justify-between border-b border-slate-700/50 bg-slate-950/35 px-4 py-4 backdrop-blur-2xl sm:px-6">
            <div>
              <h1 className="text-base font-semibold tracking-tight text-slate-100 sm:text-lg">
                Smart People Monitoring
              </h1>
              <p className="mt-1 text-xs text-slate-300/80">
                Trendy AI dashboard • Live crowd intelligence
              </p>
            </div>
            <div className="flex items-center gap-2">
              <StatusIndicator status={status} />
            </div>
          </header>

          <div className="flex-1 p-4 sm:p-6 flex flex-col lg:flex-row gap-4 sm:gap-6">
            {/* Left column: camera feed */}
            <section className="flex-1 flex flex-col space-y-4">
              <CameraFeed />

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
                <div className="glass-card rounded-2xl p-4 shadow-glass flex items-center justify-between">
                  <div>
                    <p className="text-xs text-slate-300/80">Current Count</p>
                    <p className="text-2xl font-semibold text-slate-100">
                      {peopleCount}
                    </p>
                  </div>

                  <div
                    className={`w-4 h-4 rounded-full animate-pulse shadow-[0_0_12px_currentColor] ${
                      status.level === "safe"
                        ? "bg-green-500"
                        : status.level === "warning"
                        ? "bg-yellow-400"
                        : "bg-red-500"
                    }`}
                  ></div>
                </div>
                <CrowdStats
                  label="Max Capacity"
                  value={maxCapacity}
                  accentClass="from-violet-500/25 to-indigo-300/5"
                />
                <CrowdStats
                  label="Utilization"
                  value={
                    maxCapacity > 0
                      ? `${Math.round((peopleCount / maxCapacity) * 100)}%`
                      : 'N/A'
                  }
                  accentClass="from-emerald-500/25 to-emerald-300/5"
                />
              </div>
            </section>

            {/* Right column: controls + mini chart */}
            <section className="w-full lg:w-80 xl:w-96 flex flex-col space-y-4">
              <div className="lg:hidden">
                <div className="glass-card rounded-2xl p-4 shadow-glass">
                  <CapacityControls
                    maxCapacity={maxCapacity}
                    onChangeMaxCapacity={handleChangeMaxCapacity}
                    onReset={handleReset}
                    compact
                  />
                </div>
              </div>

              <div className="glass-card flex-1 rounded-2xl p-4 shadow-glass">
                <h2 className="text-sm font-semibold text-slate-100">
                  Live Crowd Trend
                </h2>
                <p className="mt-1 text-xs text-slate-300/80">
                  Last 60 updates • Shows how crowd changes over time.
                </p>

                <div className="relative mt-4 h-40 overflow-hidden rounded-xl border border-slate-700/60 bg-gradient-to-br from-slate-900 to-slate-950 sm:h-48">
                  <div className="absolute inset-0 opacity-40">
                    <div className="absolute inset-y-0 left-1/2 w-px bg-slate-800/70" />
                    <div className="absolute inset-x-0 top-1/2 h-px bg-slate-800/70" />
                  </div>

                  <svg className="w-full h-full relative">
                    {history.length > 1 && (
                      <>
                        {(() => {
                          const maxValue =
                            Math.max(
                              ...history.map((h) => h.value),
                              maxCapacity || 1
                            ) || 1;
                          const width = 100;
                          const height = 100;
                          const points = history.map((point, idx) => {
                            const x =
                              (idx / Math.max(history.length - 1, 1)) * width;
                            const y =
                              height -
                              (Math.min(point.value, maxValue) / maxValue) *
                                height;
                            return `${x},${y}`;
                          });
                          const pathData = `M ${points.join(' L ')}`;

                          return (
                            <>
                              <defs>
                                <linearGradient
                                  id="crowdLine"
                                  x1="0"
                                  y1="0"
                                  x2="0"
                                  y2="1"
                                >
                                  <stop
                                    offset="0%"
                                    stopColor="#22c55e"
                                    stopOpacity="0.9"
                                  />
                                  <stop
                                    offset="50%"
                                    stopColor="#eab308"
                                    stopOpacity="0.8"
                                  />
                                  <stop
                                    offset="100%"
                                    stopColor="#ef4444"
                                    stopOpacity="0.9"
                                  />
                                </linearGradient>
                              </defs>
                              <path
                                d={pathData}
                                fill="none"
                                stroke="url(#crowdLine)"
                                strokeWidth="2.5"
                                strokeLinecap="round"
                                vectorEffect="non-scaling-stroke"
                                transform="scale(1,1) translate(0,0)"
                              />
                            </>
                          );
                        })()}
                      </>
                    )}
                  </svg>

                  <div className="absolute inset-x-0 bottom-0 flex justify-between px-3 pb-2 text-[10px] text-slate-400">
                    <span>Now</span>
                    <span>-60 updates</span>
                  </div>
                </div>
              </div>

              <div className="glass-card space-y-3 rounded-2xl p-4 shadow-glass">
                <h2 className="text-sm font-semibold text-slate-100">
                  SAFE: below capacity
                  FULL: capacity reached
                  DANGER: capacity exceeded
                </h2>
                <ul className="space-y-1.5 text-xs text-slate-300/85">
                  <li>
                    <span className="inline-flex h-2 w-2 rounded-full bg-safe mr-2" />
                    SAFE: less than 50% of max capacity
                  </li>
                  <li>
                    <span className="inline-flex h-2 w-2 rounded-full bg-warning mr-2" />
                    WARNING: between 50% and 80% of max capacity
                  </li>
                  <li>
                    <span className="inline-flex h-2 w-2 rounded-full bg-danger mr-2" />
                    DANGER: above 80% of max capacity
                  </li>
                </ul>
              </div>
            </section>
          </div>
        </main>
      </div>
    </div>
  );
}
