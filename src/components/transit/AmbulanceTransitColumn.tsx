import React from 'react';
import { Ambulance, Maximize2, Minimize2, CheckCircle2 } from 'lucide-react';
import { ConnectivityToggle } from './ConnectivityToggle';
import { GpsRouteProgress } from './GpsRouteProgress';
import { ParamedicLogger } from './ParamedicLogger';
import { OfflinePacketQueue } from './OfflinePacketQueue';
import { TransitLog } from '../../types';

interface AmbulanceTransitColumnProps {
  expandedCol: number | null;
  onToggleExpand: () => void;
  isOfflineZone: boolean;
  onToggleOffline: () => void;
  syncBurstNotification: string | null;
  etaMinutes: number;
  transitProgressPercent: number;
  onChangeEta: (val: number) => void;
  onQuickTransitJump: (targetEta: number, makeOffline?: boolean) => void;
  newLogBP: string;
  newLogSpo2: number;
  newLogPulse: number;
  newLogNote: string;
  onChangeBP: (val: string) => void;
  onChangeSpo2: (val: number) => void;
  onChangePulse: (val: number) => void;
  onChangeNote: (val: string) => void;
  onSubmitLog: (e?: React.FormEvent) => void;
  offlineQueue: TransitLog[];
  onAutoSyncAll: () => void;
}

export const AmbulanceTransitColumn: React.FC<AmbulanceTransitColumnProps> = ({
  expandedCol,
  onToggleExpand,
  isOfflineZone,
  onToggleOffline,
  syncBurstNotification,
  etaMinutes,
  transitProgressPercent,
  onChangeEta,
  onQuickTransitJump,
  newLogBP,
  newLogSpo2,
  newLogPulse,
  newLogNote,
  onChangeBP,
  onChangeSpo2,
  onChangePulse,
  onChangeNote,
  onSubmitLog,
  offlineQueue,
  onAutoSyncAll,
}) => {
  return (
    <section className="bg-slate-900/90 border border-slate-800 rounded-2xl flex flex-col overflow-hidden shadow-xl">
      {/* Column Header */}
      <div className="bg-gradient-to-r from-slate-900 via-slate-800 to-slate-900 px-4 py-3 border-b border-slate-700/80 flex items-center justify-between">
        <div className="flex items-center gap-2.5">
          <div className="p-2 rounded-lg bg-amber-500/15 border border-amber-500/30 text-amber-400">
            <Ambulance className="w-5 h-5" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <span className="text-[10px] font-bold uppercase tracking-wider px-1.5 py-0.5 rounded bg-amber-500/20 text-amber-300">
                Node 02 // 108 Ambulance
              </span>
              <span className="text-[11px] text-slate-400 font-mono">ALS-UK07-4412</span>
            </div>
            <h2 className="text-sm font-bold text-white">In-Transit Telemetry & Offline Sync</h2>
          </div>
        </div>
        <button
          onClick={onToggleExpand}
          className="p-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300"
          title="Toggle Full Width"
        >
          {expandedCol === 2 ? <Minimize2 className="w-4 h-4" /> : <Maximize2 className="w-4 h-4" />}
        </button>
      </div>

      <div className="p-4 space-y-4 flex-1 overflow-y-auto">
        <ConnectivityToggle
          isOfflineZone={isOfflineZone}
          onToggleOffline={onToggleOffline}
        />

        {/* Animated Burst Sync Notification Banner */}
        {syncBurstNotification && (
          <div className="p-3 rounded-xl bg-emerald-500 text-slate-950 font-bold text-xs flex items-center gap-2 shadow-lg animate-bounce">
            <CheckCircle2 className="w-5 h-5 shrink-0" />
            <span>{syncBurstNotification}</span>
          </div>
        )}

        <GpsRouteProgress
          etaMinutes={etaMinutes}
          transitProgressPercent={transitProgressPercent}
          onChangeEta={onChangeEta}
          onQuickTransitJump={onQuickTransitJump}
        />

        <ParamedicLogger
          isOfflineZone={isOfflineZone}
          newLogBP={newLogBP}
          newLogSpo2={newLogSpo2}
          newLogPulse={newLogPulse}
          newLogNote={newLogNote}
          onChangeBP={onChangeBP}
          onChangeSpo2={onChangeSpo2}
          onChangePulse={onChangePulse}
          onChangeNote={onChangeNote}
          onSubmitLog={onSubmitLog}
        />

        <OfflinePacketQueue
          offlineQueue={offlineQueue}
          onAutoSyncAll={onAutoSyncAll}
        />
      </div>
    </section>
  );
};

