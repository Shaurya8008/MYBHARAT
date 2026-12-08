import React from 'react';
import { Database, Wifi } from 'lucide-react';
import { TransitLog } from '../../types';

interface OfflinePacketQueueProps {
  offlineQueue: TransitLog[];
  onAutoSyncAll: () => void;
}

export const OfflinePacketQueue: React.FC<OfflinePacketQueueProps> = ({
  offlineQueue,
  onAutoSyncAll,
}) => {
  return (
    <div
      className={`rounded-xl border p-3.5 transition ${
        offlineQueue.length > 0
          ? 'bg-amber-950/30 border-amber-500/80'
          : 'bg-slate-950 border-slate-800'
      }`}
    >
      <div className="flex items-center justify-between mb-2">
        <div className="flex items-center gap-1.5">
          <Database
            className={`w-4 h-4 ${
              offlineQueue.length > 0 ? 'text-amber-400 animate-bounce' : 'text-slate-500'
            }`}
          />
          <span className="text-xs font-bold uppercase tracking-wider text-slate-200">
            Local SQLite / Hive Queue
          </span>
        </div>
        <span
          className={`text-xs font-mono font-bold px-2 py-0.5 rounded ${
            offlineQueue.length > 0
              ? 'bg-amber-500 text-slate-950'
              : 'bg-slate-900 text-slate-400'
          }`}
        >
          Pending Sync: {offlineQueue.length} Packet(s)
        </span>
      </div>

      {offlineQueue.length === 0 ? (
        <div className="text-[11px] text-slate-500 py-3 text-center border border-dashed border-slate-800 rounded-lg">
          Queue Empty — All ambulance telemetry packets are synced with District Hospital ER.
        </div>
      ) : (
        <div className="space-y-2">
          {offlineQueue.map((pkt) => (
            <div
              key={pkt.id}
              className="p-2.5 rounded-lg bg-slate-950/90 border border-amber-500/50 text-xs space-y-1"
            >
              <div className="flex items-center justify-between text-[10px] font-mono text-amber-300">
                <span>QUEUED @ {pkt.time} (ETA {pkt.etaAtLog}m)</span>
                <span>SHA256: {pkt.hash}</span>
              </div>
              <div className="font-bold text-white">
                BP {pkt.sysBP}/{pkt.diaBP} | SpO2 {pkt.spo2}% | HR {pkt.pulse} bpm
              </div>
              <div className="text-[11px] text-slate-300">{pkt.note}</div>
            </div>
          ))}

          <button
            onClick={onAutoSyncAll}
            className="w-full py-2 rounded-lg bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-extrabold text-xs uppercase tracking-wider flex items-center justify-center gap-1.5 shadow-lg"
          >
            <Wifi className="w-4 h-4" />
            Exit Blind-Spot & Auto-Sync {offlineQueue.length} Packet(s) Now
          </button>
        </div>
      )}
    </div>
  );
};

