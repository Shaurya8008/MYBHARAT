import React from 'react';
import { UserCheck, CheckSquare, Square, FileText } from 'lucide-react';
import { ErPrepItem } from '../../types';

interface ErReadinessChecklistProps {
  erPrepItems: ErPrepItem[];
  completedErPrepCount: number;
  onToggleErPrep: (id: string) => void;
  onOpenHandoverModal: () => void;
}

export const ErReadinessChecklist: React.FC<ErReadinessChecklistProps> = ({
  erPrepItems,
  completedErPrepCount,
  onToggleErPrep,
  onOpenHandoverModal,
}) => {
  return (
    <div className="bg-slate-950 border border-slate-800 rounded-xl p-3.5 space-y-2.5">
      <div className="flex items-center justify-between">
        <div>
          <h3 className="text-xs font-bold uppercase tracking-wider text-emerald-400 flex items-center gap-1.5">
            <UserCheck className="w-4 h-4" />
            Zero-Delay Reception Readiness Checklist
          </h3>
          <p className="text-[11px] text-slate-400">
            Prepared BEFORE ambulance crosses hospital gate
          </p>
        </div>
        <span className="text-xs font-mono font-bold px-2 py-0.5 rounded bg-slate-900 border border-slate-700 text-emerald-300">
          {completedErPrepCount}/{erPrepItems.length} Ready
        </span>
      </div>

      <div className="space-y-1.5">
        {erPrepItems.map((item) => (
          <button
            key={item.id}
            onClick={() => onToggleErPrep(item.id)}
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

      <button
        onClick={onOpenHandoverModal}
        className="w-full mt-2 py-2.5 px-4 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white font-bold text-xs uppercase tracking-wider flex items-center justify-center gap-2 shadow-lg transition"
      >
        <FileText className="w-4 h-4" />
        View Unified ABHA Golden-Hour Handover Record
      </button>
    </div>
  );
};

