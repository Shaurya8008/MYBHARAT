import React from 'react';
import { Volume2 } from 'lucide-react';
import { EmergencyPreset } from '../../types';

interface PreAlertBannerProps {
  hooterActive: boolean;
  hooterAcknowledged: boolean;
  etaMinutes: number;
  currentPreset: EmergencyPreset;
  onSilenceHooter: () => void;
}

export const PreAlertBanner: React.FC<PreAlertBannerProps> = ({
  hooterActive,
  hooterAcknowledged,
  etaMinutes,
  currentPreset,
  onSilenceHooter,
}) => {
  if (!hooterActive) return null;

  return (
    <div
      className={`p-3.5 rounded-xl border-2 transition ${
        hooterAcknowledged
          ? 'bg-red-950/50 border-red-600/60 text-red-200'
          : 'bg-red-600 text-white border-white animate-pulse shadow-2xl shadow-red-600/50'
      }`}
    >
      <div className="flex items-start justify-between gap-2">
        <div className="flex items-center gap-2.5">
          <Volume2 className="w-6 h-6 shrink-0 animate-bounce" />
          <div>
            <div className="text-xs font-black uppercase tracking-wider">
              🚨 15-MINUTE GOLDEN HOUR PRE-ALERT HOOTER TRIGGERED!
            </div>
            <div className="text-[11px] opacity-95 mt-0.5">
              Incoming RED Trauma ({currentPreset.name}) — Ambulance ETA {etaMinutes} mins. Mobilize Trauma Bay 4 & {currentPreset.requiredResources[2]} immediately!
            </div>
          </div>
        </div>
        {!hooterAcknowledged && (
          <button
            onClick={onSilenceHooter}
            className="px-2.5 py-1.5 rounded-lg bg-slate-950 text-white text-[11px] font-bold shrink-0 hover:bg-slate-800"
          >
            Silence Hooter
          </button>
        )}
      </div>
    </div>
  );
};

