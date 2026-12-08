import React from 'react';
import { ShieldAlert, CheckSquare, Square } from 'lucide-react';
import { ProtocolItem } from '../../types';

interface ProtocolChecklistProps {
  protocols: ProtocolItem[];
  completedCount: number;
  onToggleProtocol: (id: string) => void;
}

export const ProtocolChecklist: React.FC<ProtocolChecklistProps> = ({
  protocols,
  completedCount,
  onToggleProtocol,
}) => {
  return (
    <div className="bg-slate-950 border border-slate-800 rounded-xl p-3.5">
      <div className="flex items-center justify-between mb-2">
        <div>
          <h3 className="text-xs font-bold uppercase tracking-wider text-amber-300 flex items-center gap-1.5">
            <ShieldAlert className="w-4 h-4 text-amber-400" />
            Pre-Transit Stabilization Protocol
          </h3>
          <p className="text-[11px] text-slate-400">
            Mandatory golden-hour steps before ambulance departure
          </p>
        </div>
        <span className="text-xs font-mono font-bold px-2 py-0.5 rounded bg-slate-900 border border-slate-700 text-cyan-300">
          {completedCount}/{protocols.length} Done
        </span>
      </div>

      <div className="space-y-1.5">
        {protocols.map((item) => (
          <button
            key={item.id}
            onClick={() => onToggleProtocol(item.id)}
            className={`w-full p-2 rounded-lg border text-left text-xs flex items-start gap-2.5 transition ${
              item.done
                ? 'bg-emerald-950/30 border-emerald-700/50 text-emerald-200'
                : 'bg-slate-900/70 border-slate-800 text-slate-300 hover:border-slate-700'
            }`}
          >
            {item.done ? (
              <CheckSquare className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
            ) : (
              <Square className="w-4 h-4 text-slate-500 shrink-0 mt-0.5" />
            )}
            <span className={item.done ? 'line-through opacity-85' : ''}>{item.text}</span>
          </button>
        ))}
      </div>
    </div>
  );
};

