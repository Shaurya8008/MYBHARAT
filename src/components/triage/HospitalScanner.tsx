import React from 'react';
import { Radio, Lock, Send } from 'lucide-react';
import { NEARBY_HOSPITALS } from '../../constants/hospitals';
import { ReferralStatus } from '../../types';

interface HospitalScannerProps {
  selectedHospitalId: string;
  referralStatus: ReferralStatus;
  handshakeTimer: number;
  smsFallbackMode: boolean;
  smsPayloadString: string;
  onSelectHospital: (id: string) => void;
  onToggleSmsFallback: (val: boolean) => void;
  onBroadcastReferral: () => void;
}

export const HospitalScanner: React.FC<HospitalScannerProps> = ({
  selectedHospitalId,
  referralStatus,
  handshakeTimer,
  smsFallbackMode,
  smsPayloadString,
  onSelectHospital,
  onToggleSmsFallback,
  onBroadcastReferral,
}) => {
  return (
    <div className="bg-slate-950 border border-slate-800 rounded-xl p-3.5 space-y-3">
      <div className="flex items-center justify-between">
        <span className="text-xs font-bold uppercase tracking-wider text-slate-300 flex items-center gap-1.5">
          <Radio className="w-4 h-4 text-cyan-400" />
          50–100 km Live ICU & Antidote Scanner
        </span>

        {/* 2G SMS / USSD Fallback Toggle */}
        <label className="flex items-center gap-1.5 text-[11px] cursor-pointer text-amber-300">
          <input
            type="checkbox"
            checked={smsFallbackMode}
            onChange={(e) => onToggleSmsFallback(e.target.checked)}
            className="rounded border-slate-700 bg-slate-900"
          />
          <span>2G SMS Fallback</span>
        </label>
      </div>

      {/* Show 160-byte Compressed SMS Payload if Fallback toggled */}
      {smsFallbackMode && (
        <div className="p-2.5 rounded-lg bg-amber-950/40 border border-amber-600/50 text-[11px] font-mono text-amber-200">
          <div className="font-bold text-amber-400 mb-1 flex items-center justify-between">
            <span>GSM 2G / USSD ENCRYPTED PAYLOAD (160-CHAR):</span>
            <span>READY</span>
          </div>
          <div className="break-all bg-slate-950 p-1.5 rounded border border-amber-800/50 text-amber-300">
            {smsPayloadString}
          </div>
        </div>
      )}

      {/* Nearby Hospital Cards */}
      <div className="space-y-2">
        {NEARBY_HOSPITALS.map((hosp) => {
          const isDisabled = hosp.status === 'NO_VENTILATOR';
          const isSelected = selectedHospitalId === hosp.id;
          return (
            <div
              key={hosp.id}
              onClick={() => !isDisabled && onSelectHospital(hosp.id)}
              className={`p-2.5 rounded-xl border transition ${
                isDisabled
                  ? 'bg-slate-900/40 border-slate-800/80 opacity-60 cursor-not-allowed'
                  : isSelected
                  ? 'bg-cyan-950/50 border-cyan-400 cursor-pointer'
                  : 'bg-slate-900 border-slate-800 hover:border-slate-700 cursor-pointer'
              }`}
            >
              <div className="flex items-center justify-between gap-2">
                <div className="text-xs font-bold text-white">{hosp.name}</div>
                <span className="text-[11px] font-mono text-cyan-300 shrink-0">
                  {hosp.distanceKm} km ({hosp.etaMins}m)
                </span>
              </div>
              <div className="flex items-center justify-between mt-1.5 text-[11px]">
                <span
                  className={`px-1.5 py-0.5 rounded font-semibold ${
                    isDisabled
                      ? 'bg-red-950/70 text-red-400 border border-red-800/50'
                      : 'bg-emerald-950/70 text-emerald-300 border border-emerald-700/50'
                  }`}
                >
                  {hosp.badge}
                </span>
                <span className="text-slate-400 font-mono">
                  Beds:{hosp.beds} | Vent:{hosp.ventilators}
                </span>
              </div>
            </div>
          );
        })}
      </div>

      {/* Broadcast Referral CTA Button */}
      <button
        onClick={onBroadcastReferral}
        disabled={referralStatus === 'LOCKED'}
        className={`w-full py-3 px-4 rounded-xl font-bold text-xs uppercase tracking-wider flex items-center justify-center gap-2 shadow-lg transition ${
          referralStatus === 'LOCKED'
            ? 'bg-emerald-600/30 border border-emerald-500 text-emerald-300 cursor-default'
            : referralStatus === 'BROADCASTING'
            ? 'bg-amber-500 text-slate-950 animate-pulse'
            : 'bg-gradient-to-r from-cyan-500 to-blue-600 hover:from-cyan-400 hover:to-blue-500 text-slate-950 shadow-cyan-500/20'
        }`}
      >
        {referralStatus === 'LOCKED' ? (
          <>
            <Lock className="w-4 h-4" />
            Bed & ICU Ventilator Locked at District Hospital
          </>
        ) : referralStatus === 'BROADCASTING' ? (
          <>
            <Radio className="w-4 h-4 animate-spin" />
            Awaiting Hospital Handshake ({handshakeTimer}s)... See Col 3
          </>
        ) : (
          <>
            <Send className="w-4 h-4" />
            Broadcast Smart Referral & Request Bed Lock
          </>
        )}
      </button>
    </div>
  );
};

