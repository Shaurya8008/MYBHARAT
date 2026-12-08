import React from 'react';
import { Sparkles } from 'lucide-react';
import { EMERGENCY_PRESETS } from '../../constants/presets';

interface PresetSelectorProps {
  selectedPresetKey: string;
  onSelectPreset: (key: string) => void;
}

export const PresetSelector: React.FC<PresetSelectorProps> = ({
  selectedPresetKey,
  onSelectPreset,
}) => {
  return (
    <div>
      <div className="flex items-center justify-between mb-1.5">
        <label className="text-[11px] font-bold uppercase tracking-wider text-slate-400 flex items-center gap-1">
          <Sparkles className="w-3.5 h-3.5 text-cyan-400" />
          1-Click Rural Emergency Scenarios (Test Fast)
        </label>
        <span className="text-[10px] text-slate-500">Auto-loads vitals & protocol</span>
      </div>
      <div className="grid grid-cols-2 gap-1.5">
        {Object.values(EMERGENCY_PRESETS).map((preset) => (
          <button
            key={preset.id}
            onClick={() => onSelectPreset(preset.id)}
            className={`p-2 rounded-xl border text-left transition flex flex-col justify-between ${
              selectedPresetKey === preset.id
                ? 'bg-cyan-950/60 border-cyan-400 text-white shadow-sm shadow-cyan-500/20'
                : 'bg-slate-950/70 border-slate-800 text-slate-300 hover:border-slate-700'
            }`}
          >
            <div className="text-xs font-bold leading-snug">{preset.name}</div>
            <div className="text-[10px] text-cyan-300/80 mt-0.5 truncate">{preset.tag}</div>
          </button>
        ))}
      </div>
    </div>
  );
};

