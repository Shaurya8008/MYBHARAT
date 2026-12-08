import React from 'react';
import { Syringe } from 'lucide-react';

interface ParamedicLoggerProps {
  isOfflineZone: boolean;
  newLogBP: string;
  newLogSpo2: number;
  newLogPulse: number;
  newLogNote: string;
  onChangeBP: (val: string) => void;
  onChangeSpo2: (val: number) => void;
  onChangePulse: (val: number) => void;
  onChangeNote: (val: string) => void;
  onSubmitLog: (e?: React.FormEvent) => void;
}

export const ParamedicLogger: React.FC<ParamedicLoggerProps> = ({
  isOfflineZone,
  newLogBP,
  newLogSpo2,
  newLogPulse,
  newLogNote,
  onChangeBP,
  onChangeSpo2,
  onChangePulse,
  onChangeNote,
  onSubmitLog,
}) => {
  return (
    <form
      onSubmit={onSubmitLog}
      className="bg-slate-950 border border-slate-800 rounded-xl p-3.5 space-y-2.5"
    >
      <div className="flex items-center justify-between">
        <span className="text-xs font-bold uppercase tracking-wider text-slate-300 flex items-center gap-1.5">
          <Syringe className="w-4 h-4 text-cyan-400" />
          Paramedic Vitals & Intervention Logger
        </span>
        <span
          className={`text-[10px] font-mono px-1.5 py-0.5 rounded ${
            isOfflineZone
              ? 'bg-amber-500/20 text-amber-300 border border-amber-500/40'
              : 'bg-emerald-500/20 text-emerald-300'
          }`}
        >
          Target: {isOfflineZone ? 'Local SQLite Queue' : 'Live WebSocket'}
        </span>
      </div>

      <div className="grid grid-cols-3 gap-2">
        <div>
          <label className="text-[10px] text-slate-400 block mb-0.5">BP (mmHg)</label>
          <input
            type="text"
            value={newLogBP}
            onChange={(e) => onChangeBP(e.target.value)}
            className="w-full px-2 py-1.5 rounded-lg bg-slate-900 border border-slate-700 text-xs font-mono text-white"
          />
        </div>
        <div>
          <label className="text-[10px] text-slate-400 block mb-0.5">SpO2 (%)</label>
          <input
            type="number"
            value={newLogSpo2}
            onChange={(e) => onChangeSpo2(Number(e.target.value))}
            className="w-full px-2 py-1.5 rounded-lg bg-slate-900 border border-slate-700 text-xs font-mono text-white"
          />
        </div>
        <div>
          <label className="text-[10px] text-slate-400 block mb-0.5">Pulse (BPM)</label>
          <input
            type="number"
            value={newLogPulse}
            onChange={(e) => onChangePulse(Number(e.target.value))}
            className="w-full px-2 py-1.5 rounded-lg bg-slate-900 border border-slate-700 text-xs font-mono text-white"
          />
        </div>
      </div>

      <div>
        <label className="text-[10px] text-slate-400 block mb-0.5">
          In-Transit Intervention / Clinical Note
        </label>
        <div className="flex gap-1.5">
          <input
            type="text"
            value={newLogNote}
            onChange={(e) => onChangeNote(e.target.value)}
            placeholder="e.g., Atropine 0.6mg IV stat, O2 @ 10L/min"
            className="flex-1 px-2.5 py-1.5 rounded-lg bg-slate-900 border border-slate-700 text-xs text-white"
          />
          <button
            type="submit"
            className={`px-3 py-1.5 rounded-lg text-xs font-bold shrink-0 transition ${
              isOfflineZone
                ? 'bg-amber-500 hover:bg-amber-400 text-slate-950'
                : 'bg-cyan-500 hover:bg-cyan-400 text-slate-950'
            }`}
          >
            {isOfflineZone ? '+ Queue Offline' : '+ Push Live'}
          </button>
        </div>
      </div>
    </form>
  );
};

