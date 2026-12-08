import React from 'react';
import { Activity } from 'lucide-react';
import { TransitLog, EmergencyPreset } from '../../types';

interface IncomingTelemetryStreamProps {
  patientName: string;
  currentPreset: EmergencyPreset;
  isOfflineZone: boolean;
  completedProtocolsCount: number;
  protocolsCount: number;
  syncedLogs: TransitLog[];
}

export const IncomingTelemetryStream: React.FC<IncomingTelemetryStreamProps> = ({
  patientName,
  currentPreset,
  isOfflineZone,
  completedProtocolsCount,
  protocolsCount,
  syncedLogs,
}) => {
  return (
    <div className="bg-slate-950 border border-slate-800 rounded-xl p-3.5 space-y-3">
      <div className="flex items-center justify-between">
        <div>
          <h3 className="text-xs font-bold uppercase tracking-wider text-slate-200 flex items-center gap-1.5">
            <Activity className="w-4 h-4 text-rose-400" />
            Live Incoming Patient Telemetry Stream
          </h3>
          <p className="text-[11px] text-slate-400">
            {patientName} • {currentPreset.name}
          </p>
        </div>

        <div className="text-right">
          <span
            className={`text-[10px] font-mono px-2 py-0.5 rounded font-bold ${
              isOfflineZone
                ? 'bg-amber-500/20 text-amber-300 border border-amber-500/40'
                : 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/40'
            }`}
          >
            {isOfflineZone ? 'SIGNAL BLIND-SPOT (WAITING SYNC)' : 'LIVE WEBSOCKET STREAM'}
          </span>
        </div>
      </div>

      {/* PHC Pre-Transit Stabilization Status Bar */}
      <div className="p-2.5 rounded-lg bg-slate-900 border border-slate-800 flex items-center justify-between text-xs">
        <span className="text-slate-300">PHC Stabilization Protocol Completed:</span>
        <span className="font-mono font-bold text-cyan-300">
          {completedProtocolsCount} of {protocolsCount} Steps Verified
        </span>
      </div>

      {/* In-Transit Paramedic Logs Feed */}
      <div className="space-y-2 max-h-48 overflow-y-auto pr-1">
        {syncedLogs.map((log, index) => (
          <div
            key={log.id}
            className={`p-2.5 rounded-lg border text-xs transition ${
              log.source === 'BURST_SYNCED'
                ? 'bg-emerald-950/30 border-emerald-500/60'
                : index === 0
                ? 'bg-slate-900 border-slate-700'
                : 'bg-slate-900/50 border-slate-800/80 opacity-80'
            }`}
          >
            <div className="flex items-center justify-between text-[10px] font-mono mb-1">
              <span className="text-cyan-300">
                {log.time} (ETA {log.etaAtLog}m)
              </span>
              <span
                className={`px-1.5 py-0.2 rounded ${
                  log.source === 'BURST_SYNCED'
                    ? 'bg-emerald-500 text-slate-950 font-bold'
                    : 'text-slate-400'
                }`}
              >
                {log.source === 'BURST_SYNCED' ? '✓ OFFLINE PACKET SYNCED' : `HASH ${log.hash}`}
              </span>
            </div>
            <div className="flex items-center gap-3 font-mono font-bold text-white text-xs">
              <span className={log.sysBP < 90 ? 'text-red-400' : 'text-emerald-400'}>
                BP: {log.sysBP}/{log.diaBP}
              </span>
              <span>•</span>
              <span className={log.spo2 < 92 ? 'text-amber-400' : 'text-cyan-300'}>
                SpO2: {log.spo2}%
              </span>
              <span>•</span>
              <span>HR: {log.pulse} bpm</span>
            </div>
            <div className="text-[11px] text-slate-300 mt-1">{log.note}</div>
          </div>
        ))}
      </div>
    </div>
  );
};

