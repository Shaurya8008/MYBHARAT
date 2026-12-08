import React from 'react';
import { TriageResult, ProtocolItem, TransitLog } from '../../types';

interface HandoverModalProps {
  isOpen: boolean;
  onClose: () => void;
  abhaId: string;
  triageResult: TriageResult;
  protocols: ProtocolItem[];
  syncedLogs: TransitLog[];
}

export const HandoverModal: React.FC<HandoverModalProps> = ({
  isOpen,
  onClose,
  abhaId,
  triageResult,
  protocols,
  syncedLogs,
}) => {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 bg-slate-950/85 backdrop-blur-sm flex items-center justify-center p-4">
      <div className="bg-slate-900 border border-slate-700 rounded-2xl max-w-2xl w-full p-6 shadow-2xl space-y-4 max-h-[90vh] overflow-y-auto">
        <div className="flex items-start justify-between border-b border-slate-800 pb-3">
          <div>
            <span className="text-[10px] font-mono uppercase tracking-widest px-2 py-0.5 rounded bg-emerald-500/20 text-emerald-300 border border-emerald-500/30">
              Ayushman Bharat Digital Mission (ABDM) Compliant
            </span>
            <h2 className="text-lg font-extrabold text-white mt-1">
              Golden-Hour Continuity of Care Handover Record
            </h2>
            <p className="text-xs text-slate-400">
              Provisional Token: <strong className="font-mono text-cyan-300">{abhaId}</strong> • Zero Data Loss Audit Trail
            </p>
          </div>
          <button
            onClick={onClose}
            className="px-3 py-1 rounded-lg bg-slate-800 hover:bg-slate-700 text-xs font-bold text-slate-300"
          >
            Close ✕
          </button>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs">
          <div className="p-3 rounded-xl bg-slate-950 border border-slate-800">
            <div className="text-slate-400 text-[10px] uppercase font-bold">1. Origin PHC</div>
            <div className="font-bold text-white mt-0.5">PHC Chakrata (Rural)</div>
            <div className="text-cyan-300 text-[11px] mt-1">
              Triage: {triageResult.level} (MEWS {triageResult.score})
            </div>
          </div>
          <div className="p-3 rounded-xl bg-slate-950 border border-slate-800">
            <div className="text-slate-400 text-[10px] uppercase font-bold">2. Transit Unit</div>
            <div className="font-bold text-white mt-0.5">108 ALS Ambulance</div>
            <div className="text-emerald-400 text-[11px] mt-1">
              {syncedLogs.length} Verified Packets (100% Sync)
            </div>
          </div>
          <div className="p-3 rounded-xl bg-slate-950 border border-slate-800">
            <div className="text-slate-400 text-[10px] uppercase font-bold">3. Receiving Hospital</div>
            <div className="font-bold text-white mt-0.5">District Hospital Dehradun</div>
            <div className="text-amber-300 text-[11px] mt-1">
              Door-to-Needle: &lt; 90 Seconds
            </div>
          </div>
        </div>

        <div className="space-y-2 text-xs">
          <h4 className="font-bold uppercase tracking-wider text-slate-400 text-[11px]">
            PHC Stabilization Actions Logged:
          </h4>
          <div className="p-3 rounded-xl bg-slate-950 border border-slate-800 space-y-1">
            {protocols.map((p) => (
              <div key={p.id} className="flex items-center gap-2">
                <span className={p.done ? 'text-emerald-400' : 'text-amber-400'}>
                  {p.done ? '✓ Completed:' : '• Pending:'}
                </span>
                <span className="text-slate-200">{p.text}</span>
              </div>
            ))}
          </div>
        </div>

        <div className="space-y-2 text-xs">
          <h4 className="font-bold uppercase tracking-wider text-slate-400 text-[11px]">
            Cryptographically Verified Ambulance Telemetry Timeline:
          </h4>
          <div className="p-3 rounded-xl bg-slate-950 border border-slate-800 space-y-2">
            {syncedLogs.map((l) => (
              <div key={l.id} className="border-b border-slate-900 pb-1.5 last:border-none last:pb-0">
                <div className="flex justify-between font-mono text-[10px] text-cyan-400">
                  <span>{l.time} (ETA {l.etaAtLog}m)</span>
                  <span>SHA-256: {l.hash}</span>
                </div>
                <div className="font-bold text-white">
                  BP {l.sysBP}/{l.diaBP} mmHg | SpO2 {l.spo2}% | Pulse {l.pulse} bpm — {l.note}
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="flex justify-end gap-2 pt-2">
          <button
            onClick={onClose}
            className="px-4 py-2 rounded-xl bg-cyan-500 hover:bg-cyan-400 text-slate-950 font-extrabold text-xs uppercase tracking-wider"
          >
            Done / Return to Live Command Center
          </button>
        </div>
      </div>
    </div>
  );
};

