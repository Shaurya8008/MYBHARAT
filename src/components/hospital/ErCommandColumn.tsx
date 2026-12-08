import React from 'react';
import { Hospital, Maximize2, Minimize2 } from 'lucide-react';
import { PreAlertBanner } from './PreAlertBanner';
import { ResourceInventory } from './ResourceInventory';
import { HandshakeLockCard } from './HandshakeLockCard';
import { IncomingTelemetryStream } from './IncomingTelemetryStream';
import { ErReadinessChecklist } from './ErReadinessChecklist';
import { HospitalInventory, ReferralStatus, EmergencyPreset, TransitLog, ErPrepItem } from '../../types';

interface ErCommandColumnProps {
  expandedCol: number | null;
  onToggleExpand: () => void;
  hooterActive: boolean;
  hooterAcknowledged: boolean;
  etaMinutes: number;
  currentPreset: EmergencyPreset;
  onSilenceHooter: () => void;
  hospitalInventory: HospitalInventory;
  referralStatus: ReferralStatus;
  handshakeTimer: number;
  handshakeTimestamp: string | null;
  abhaId: string;
  patientName: string;
  isOfflineZone: boolean;
  completedProtocolsCount: number;
  protocolsCount: number;
  syncedLogs: TransitLog[];
  erPrepItems: ErPrepItem[];
  completedErPrepCount: number;
  onToggleErPrep: (id: string) => void;
  onOpenHandoverModal: () => void;
  onSimulateBroadcast: () => void;
  onAcceptAndLockBed: () => void;
}

export const ErCommandColumn: React.FC<ErCommandColumnProps> = ({
  expandedCol,
  onToggleExpand,
  hooterActive,
  hooterAcknowledged,
  etaMinutes,
  currentPreset,
  onSilenceHooter,
  hospitalInventory,
  referralStatus,
  handshakeTimer,
  handshakeTimestamp,
  abhaId,
  patientName,
  isOfflineZone,
  completedProtocolsCount,
  protocolsCount,
  syncedLogs,
  erPrepItems,
  completedErPrepCount,
  onToggleErPrep,
  onOpenHandoverModal,
  onSimulateBroadcast,
  onAcceptAndLockBed,
}) => {
  return (
    <section
      className={`bg-slate-900/90 border-2 rounded-2xl flex flex-col overflow-hidden shadow-xl transition ${
        hooterActive && !hooterAcknowledged
          ? 'border-red-500 shadow-red-600/30'
          : 'border-slate-800'
      }`}
    >
      {/* Column Header */}
      <div className="bg-gradient-to-r from-slate-900 via-slate-800 to-slate-900 px-4 py-3 border-b border-slate-700/80 flex items-center justify-between">
        <div className="flex items-center gap-2.5">
          <div className="p-2 rounded-lg bg-rose-500/15 border border-rose-500/30 text-rose-400">
            <Hospital className="w-5 h-5" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <span className="text-[10px] font-bold uppercase tracking-wider px-1.5 py-0.5 rounded bg-rose-500/20 text-rose-300">
                Node 03 // Receiving ER Wall TV
              </span>
              <span className="text-[11px] text-slate-400 font-mono">DH-DEHRADUN-TRAUMA</span>
            </div>
            <h2 className="text-sm font-bold text-white">District Hospital Command Dashboard</h2>
          </div>
        </div>
        <button
          onClick={onToggleExpand}
          className="p-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300"
          title="Toggle Full Width"
        >
          {expandedCol === 3 ? <Minimize2 className="w-4 h-4" /> : <Maximize2 className="w-4 h-4" />}
        </button>
      </div>

      <div className="p-4 space-y-4 flex-1 overflow-y-auto">
        <PreAlertBanner
          hooterActive={hooterActive}
          hooterAcknowledged={hooterAcknowledged}
          etaMinutes={etaMinutes}
          currentPreset={currentPreset}
          onSilenceHooter={onSilenceHooter}
        />

        <ResourceInventory
          hospitalInventory={hospitalInventory}
          referralStatus={referralStatus}
          abhaId={abhaId}
        />

        <HandshakeLockCard
          referralStatus={referralStatus}
          handshakeTimer={handshakeTimer}
          handshakeTimestamp={handshakeTimestamp}
          abhaId={abhaId}
          currentPreset={currentPreset}
          onSimulateBroadcast={onSimulateBroadcast}
          onAcceptAndLockBed={onAcceptAndLockBed}
        />

        <IncomingTelemetryStream
          patientName={patientName}
          currentPreset={currentPreset}
          isOfflineZone={isOfflineZone}
          completedProtocolsCount={completedProtocolsCount}
          protocolsCount={protocolsCount}
          syncedLogs={syncedLogs}
        />

        <ErReadinessChecklist
          erPrepItems={erPrepItems}
          completedErPrepCount={completedErPrepCount}
          onToggleErPrep={onToggleErPrep}
          onOpenHandoverModal={onOpenHandoverModal}
        />
      </div>
    </section>
  );
};

