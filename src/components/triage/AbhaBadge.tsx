import React from 'react';
import { ShieldCheck } from 'lucide-react';

interface AbhaBadgeProps {
  abhaId: string;
  patientName: string;
  isUnconsciousNoAadhaar: boolean;
  onToggleUnconscious: (val: boolean) => void;
}

export const AbhaBadge: React.FC<AbhaBadgeProps> = ({
  abhaId,
  patientName,
  isUnconsciousNoAadhaar,
  onToggleUnconscious,
}) => {
  return (
    <div className="bg-slate-950/90 border border-slate-800 rounded-xl p-3 flex flex-col gap-2">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <ShieldCheck className="w-4 h-4 text-emerald-400" />
          <span className="text-xs font-bold text-slate-200">Provisional Emergency ABHA ID</span>
        </div>
        <span className="font-mono text-xs font-bold px-2 py-0.5 rounded bg-emerald-500/15 text-emerald-300 border border-emerald-500/30">
          {abhaId}
        </span>
      </div>
      <div className="flex items-center justify-between text-[11px] text-slate-400 pt-1 border-t border-slate-900">
        <span>Patient: <strong className="text-slate-200">{patientName}</strong></span>
        <label className="flex items-center gap-1.5 cursor-pointer select-none text-amber-300">
          <input
            type="checkbox"
            checked={isUnconsciousNoAadhaar}
            onChange={(e) => onToggleUnconscious(e.target.checked)}
            className="rounded border-slate-700 bg-slate-900 text-cyan-500"
          />
          <span>Unconscious / Bypass Aadhaar OTP</span>
        </label>
      </div>
    </div>
  );
};

