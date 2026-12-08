import React from 'react';
import { AlertTriangle } from 'lucide-react';
import { Vitals, TriageResult } from '../../types';

interface VitalsSlidersProps {
  vitals: Vitals;
  triageResult: TriageResult;
  onChangeVitals: (vitals: Vitals) => void;
}

export const VitalsSliders: React.FC<VitalsSlidersProps> = ({
  vitals,
  triageResult,
  onChangeVitals,
}) => {
  return (
    <div className="bg-slate-950 border border-slate-800 rounded-xl p-3.5 space-y-3">
      <div className="flex items-center justify-between">
        <span className="text-xs font-bold uppercase tracking-wider text-slate-400">
          Patient Vitals & Offline Rule Engine
        </span>
        <span className="text-[11px] font-mono text-slate-400">MEWS Score: {triageResult.score}</span>
      </div>

      {/* Interactive Vitals Sliders */}
      <div className="grid grid-cols-2 gap-3">
        {/* Systolic BP */}
        <div className="bg-slate-900/90 p-2.5 rounded-lg border border-slate-800">
          <div className="flex justify-between text-xs mb-1">
            <span className="text-slate-400">BP (mmHg)</span>
            <span
              className={`font-mono font-bold ${
                vitals.sysBP < 90 ? 'text-red-400' : 'text-emerald-400'
              }`}
            >
              {vitals.sysBP}/{vitals.diaBP}
            </span>
          </div>
          <input
            type="range"
            min="50"
            max="180"
            value={vitals.sysBP}
            onChange={(e) =>
              onChangeVitals({ ...vitals, sysBP: Number(e.target.value) })
            }
            className="w-full accent-cyan-400 h-1.5 bg-slate-800 rounded-lg cursor-pointer"
          />
        </div>

        {/* Pulse Rate */}
        <div className="bg-slate-900/90 p-2.5 rounded-lg border border-slate-800">
          <div className="flex justify-between text-xs mb-1">
            <span className="text-slate-400">Pulse (BPM)</span>
            <span
              className={`font-mono font-bold ${
                vitals.pulse > 110 ? 'text-amber-400' : 'text-emerald-400'
              }`}
            >
              {vitals.pulse} bpm
            </span>
          </div>
          <input
            type="range"
            min="40"
            max="170"
            value={vitals.pulse}
            onChange={(e) =>
              onChangeVitals({ ...vitals, pulse: Number(e.target.value) })
            }
            className="w-full accent-cyan-400 h-1.5 bg-slate-800 rounded-lg cursor-pointer"
          />
        </div>

        {/* SpO2 */}
        <div className="bg-slate-900/90 p-2.5 rounded-lg border border-slate-800">
          <div className="flex justify-between text-xs mb-1">
            <span className="text-slate-400">SpO2 (%)</span>
            <span
              className={`font-mono font-bold ${
                vitals.spo2 < 92 ? 'text-red-400' : 'text-emerald-400'
              }`}
            >
              {vitals.spo2}%
            </span>
          </div>
          <input
            type="range"
            min="70"
            max="100"
            value={vitals.spo2}
            onChange={(e) =>
              onChangeVitals({ ...vitals, spo2: Number(e.target.value) })
            }
            className="w-full accent-cyan-400 h-1.5 bg-slate-800 rounded-lg cursor-pointer"
          />
        </div>

        {/* GCS Coma Scale */}
        <div className="bg-slate-900/90 p-2.5 rounded-lg border border-slate-800">
          <div className="flex justify-between text-xs mb-1">
            <span className="text-slate-400">GCS (3-15)</span>
            <span
              className={`font-mono font-bold ${
                vitals.gcs <= 12 ? 'text-red-400' : 'text-emerald-400'
              }`}
            >
              {vitals.gcs}/15
            </span>
          </div>
          <input
            type="range"
            min="3"
            max="15"
            value={vitals.gcs}
            onChange={(e) =>
              onChangeVitals({ ...vitals, gcs: Number(e.target.value) })
            }
            className="w-full accent-cyan-400 h-1.5 bg-slate-800 rounded-lg cursor-pointer"
          />
        </div>
      </div>

      {/* Computed Severity Banner */}
      <div className={`p-3 rounded-xl border ${triageResult.colorClass} flex items-center justify-between`}>
        <div>
          <div className="text-xs font-extrabold tracking-wide flex items-center gap-1.5">
            <AlertTriangle className="w-4 h-4 shrink-0" />
            {triageResult.label}
          </div>
          <div className="text-[11px] opacity-90 mt-0.5">{triageResult.subtext}</div>
        </div>
        <span className={`px-2.5 py-1 rounded-lg text-xs font-black ${triageResult.badgeClass}`}>
          {triageResult.level}
        </span>
      </div>
    </div>
  );
};

