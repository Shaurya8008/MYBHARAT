import React from 'react';
import { CloudOff, Wifi } from 'lucide-react';

interface ConnectivityToggleProps {
  isOfflineZone: boolean;
  onToggleOffline: () => void;
}

export const ConnectivityToggle: React.FC<ConnectivityToggleProps> = ({
  isOfflineZone,
  onToggleOffline,
}) => {
  return (
    <div
      className={`p-3.5 rounded-xl border-2 transition ${
        isOfflineZone
          ? 'bg-amber-950/40 border-amber-500 shadow-lg shadow-amber-500/10'
          : 'bg-emerald-950/30 border-emerald-600/60'
      }`}
    >
      <div className="flex items-center justify-between gap-2">
        <div className="flex items-center gap-2.5">
          {isOfflineZone ? (
            <div className="p-2 rounded-lg bg-amber-500 text-slate-950 animate-pulse">
              <CloudOff className="w-5 h-5" />
            </div>
          ) : (
            <div className="p-2 rounded-lg bg-emerald-500 text-slate-950">
              <Wifi className="w-5 h-5" />
            </div>
          )}
          <div>
            <div className="text-[10px] font-bold uppercase tracking-wider text-slate-300">
              Highway Connectivity Simulator (Judge Demo)
            </div>
            <div
              className={`text-xs font-extrabold ${
                isOfflineZone ? 'text-amber-300' : 'text-emerald-300'
              }`}
            >
              {isOfflineZone
                ? 'OFFLINE BLIND-SPOT (SQLite/Hive Local Queue)'
                : '4G / WEBSOCKETS ONLINE (Live Stream)'}
            </div>
          </div>
        </div>

        <button
          onClick={onToggleOffline}
          className={`px-3 py-2 rounded-xl text-xs font-extrabold uppercase tracking-wider transition shadow ${
            isOfflineZone
              ? 'bg-emerald-500 hover:bg-emerald-400 text-slate-950'
              : 'bg-amber-500 hover:bg-amber-400 text-slate-950'
          }`}
        >
          {isOfflineZone ? 'Restore 4G & Sync' : 'Simulate Dead-Zone'}
        </button>
      </div>

      <p className="text-[11px] text-slate-300 mt-2 leading-relaxed">
        {isOfflineZone
          ? '⚠️ Network lost in hilly highway stretch! Paramedic logs are now encrypted & stored locally in SQLite. Toggle back online to burst-sync to District Hospital.'
          : '✓ Continuous WebSocket telemetry active. Every paramedic entry reflects on the ER Wall Dashboard in <120ms.'}
      </p>
    </div>
  );
};

