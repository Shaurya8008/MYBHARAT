import React from 'react';
import { Unlock, Radio, Lock, CheckCircle2 } from 'lucide-react';
import { ReferralStatus, EmergencyPreset } from '../../types';

interface HandshakeLockCardProps {
  referralStatus: ReferralStatus;
  handshakeTimer: number;
  handshakeTimestamp: string | null;
  abhaId: string;
  currentPreset: EmergencyPreset;
  onSimulateBroadcast: () => void;
  onAcceptAndLockBed: () => void;
}

export const HandshakeLockCard: React.FC<HandshakeLockCardProps> = ({
  referralStatus,
  handshakeTimer,
  handshakeTimestamp,
  abhaId,
  currentPreset,
  onSimulateBroadcast,
  onAcceptAndLockBed,
}) => {
  return (
    <div
      className={`p-3.5 rounded-xl border transition ${
        referralStatus === 'BROADCASTING'
          ? 'bg-amber-950/40 border-amber-400 shadow-lg shadow-amber-500/10'
          : referralStatus === 'LOCKED'
          ? 'bg-emerald-950/30 border-emerald-600/60'
          : 'bg-slate-950 border-slate-800'
      }`}
    >
      {referralStatus === 'IDLE' && (
        <div className="flex items-center justify-between text-xs text-slate-400 py-1">
          <div className="flex items-center gap-2">
            <Unlock className="w-4 h-4 text-slate-500" />
            <span>No active incoming referral lock. Click "Broadcast Referral" in Column 1.</span>
          </div>
          <button
            onClick={onSimulateBroadcast}
            className="px-2.5 py-1 rounded bg-slate-800 hover:bg-slate-700 text-cyan-300 text-[11px] font-semibold shrink-0"
          >
            Simulate Broadcast
          </button>
        </div>
      )}

      {referralStatus === 'BROADCASTING' && (
        <div className="space-y-2.5">
          <div className="flex items-center justify-between">
            <span className="text-xs font-extrabold uppercase tracking-wider text-amber-300 flex items-center gap-1.5">
              <Radio className="w-4 h-4 animate-ping text-amber-400" />
              Incoming PHC Referral Handshake Request
            </span>
            <span className="px-2 py-0.5 rounded bg-amber-500 text-slate-950 font-mono text-xs font-black">
              Auto-Failover in {handshakeTimer}s
            </span>
          </div>
          <div className="text-xs text-slate-200">
            <strong>{currentPreset.name}</strong> from PHC Chakrata (38 km). Requires:{' '}
            <span className="text-cyan-300 font-semibold">
              {currentPreset.requiredResources.join(' + ')}
            </span>
          </div>
          <button
            onClick={onAcceptAndLockBed}
            className="w-full py-2.5 px-4 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-extrabold text-xs uppercase tracking-wider flex items-center justify-center gap-2 shadow-lg"
          >
            <Lock className="w-4 h-4" />
            Accept Handshake & Lock Trauma Bed + Ventilator Now
          </button>
        </div>
      )}

      {referralStatus === 'LOCKED' && (
        <div className="flex items-center justify-between">
          <div>
            <div className="text-xs font-extrabold text-emerald-300 flex items-center gap-1.5">
              <CheckCircle2 className="w-4 h-4 text-emerald-400" />
              HANDSHAKE LOCKED // ZERO REFERRAL PING-PONG
            </div>
            <div className="text-[11px] text-slate-300 mt-0.5">
              Token <span className="font-mono text-cyan-300">{abhaId}</span> bound to Trauma Bay 4 at{' '}
              {handshakeTimestamp}
            </div>
          </div>
          <span className="px-2.5 py-1 rounded-lg bg-emerald-500/20 border border-emerald-500/40 text-emerald-300 text-xs font-mono font-bold">
            BED #04 LOCKED
          </span>
        </div>
      )}
    </div>
  );
};

