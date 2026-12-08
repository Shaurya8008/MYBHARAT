import React from 'react';
import { Navigation } from 'lucide-react';

interface GpsRouteProgressProps {
  etaMinutes: number;
  transitProgressPercent: number;
  onChangeEta: (val: number) => void;
  onQuickTransitJump: (targetEta: number, makeOffline?: boolean) => void;
}

export const GpsRouteProgress: React.FC<GpsRouteProgressProps> = ({
  etaMinutes,
  transitProgressPercent,
  onChangeEta,
  onQuickTransitJump,
}) => {
  return (
    <div className="bg-slate-950 border border-slate-800 rounded-xl p-3.5 space-y-3">
      <div className="flex items-center justify-between">
        <span className="text-xs font-bold uppercase tracking-wider text-slate-300 flex items-center gap-1.5">
          <Navigation className="w-4 h-4 text-amber-400" />
          Live GPS Corridor (NH-72 // 38 km)
        </span>
        <span
          className={`px-2 py-0.5 rounded text-xs font-mono font-bold ${
            etaMinutes <= 15
              ? 'bg-red-600 text-white animate-pulse'
              : 'bg-amber-500/20 text-amber-300 border border-amber-500/30'
          }`}
        >
          ETA: {etaMinutes} mins ({Math.max(0, Math.round((etaMinutes / 45) * 38))} km left)
        </span>
      </div>

      {/* Interactive SVG Highway Progress Visual */}
      <div className="relative pt-4 pb-2 px-2 bg-slate-900/90 rounded-xl border border-slate-800">
        {/* Dead-zone visual indicator */}
        <div
          className="absolute top-2 left-[32%] w-[26%] h-6 rounded bg-amber-500/10 border border-dashed border-amber-500/40 flex items-center justify-center text-[9px] font-mono text-amber-300"
          title="Rural Highway 4G Blind-Spot Zone"
        >
          Dead-Zone (28m)
        </div>
        {/* 15-min Hooter threshold marker */}
        <div
          className="absolute top-2 left-[66%] w-[28%] h-6 rounded bg-red-500/15 border border-dashed border-red-500/40 flex items-center justify-center text-[9px] font-mono text-red-300"
          title="15-Min ER Pre-Alert Hooter Zone"
        >
          15m Hooter Zone
        </div>

        <div className="mt-6 h-2.5 w-full bg-slate-800 rounded-full overflow-hidden relative">
          <div
            className={`h-full transition-all duration-300 ${
              etaMinutes <= 15
                ? 'bg-gradient-to-r from-amber-500 to-red-500'
                : 'bg-gradient-to-r from-cyan-500 to-amber-400'
            }`}
            style={{ width: `${transitProgressPercent}%` }}
          />
        </div>

        <div className="flex justify-between text-[10px] font-mono text-slate-400 mt-1.5">
          <span>PHC Chakrata (0km)</span>
          <span className="text-amber-300">Progress: {transitProgressPercent}%</span>
          <span className="text-rose-400 font-bold">District ER (38km)</span>
        </div>
      </div>

      {/* ETA Slider */}
      <div>
        <div className="flex justify-between text-[11px] text-slate-400 mb-1">
          <span>Drag Ambulance ETA Slider:</span>
          <span className="text-cyan-300 font-mono">
            {etaMinutes <= 15 ? '🚨 ER HOOTER THRESHOLD CROSSED' : 'En Route'}
          </span>
        </div>
        <input
          type="range"
          min="0"
          max="45"
          value={etaMinutes}
          onChange={(e) => onChangeEta(Number(e.target.value))}
          className="w-full accent-amber-400 h-2 bg-slate-800 rounded-lg cursor-pointer"
        />
      </div>

      {/* 4 Quick Stage Jump Buttons */}
      <div className="grid grid-cols-2 gap-1.5 pt-1">
        <button
          onClick={() => onQuickTransitJump(42, false)}
          className="p-2 rounded-lg bg-slate-900 hover:bg-slate-800 border border-slate-800 text-[11px] font-semibold text-slate-200 text-left flex items-center justify-between"
        >
          <span>1. Depart PHC</span>
          <span className="font-mono text-slate-400">42m</span>
        </button>
        <button
          onClick={() => onQuickTransitJump(28, true)}
          className="p-2 rounded-lg bg-amber-950/50 hover:bg-amber-900/50 border border-amber-700/60 text-[11px] font-semibold text-amber-200 text-left flex items-center justify-between"
        >
          <span>2. Enter Blind-Spot</span>
          <span className="font-mono text-amber-400">28m</span>
        </button>
        <button
          onClick={() => onQuickTransitJump(12, false)}
          className="p-2 rounded-lg bg-red-950/60 hover:bg-red-900/60 border border-red-600/60 text-[11px] font-bold text-red-200 text-left flex items-center justify-between"
        >
          <span>3. Trigger 15m Hooter</span>
          <span className="font-mono text-red-400">12m</span>
        </button>
        <button
          onClick={() => onQuickTransitJump(0, false)}
          className="p-2 rounded-lg bg-emerald-950/50 hover:bg-emerald-900/50 border border-emerald-700/60 text-[11px] font-semibold text-emerald-200 text-left flex items-center justify-between"
        >
          <span>4. Arrived ER Gate</span>
          <span className="font-mono text-emerald-400">0m</span>
        </button>
      </div>
    </div>
  );
};

