import React from 'react';
import { Stethoscope, Maximize2, Minimize2 } from 'lucide-react';
import { PresetSelector } from './PresetSelector';
import { VoiceToTriage } from './VoiceToTriage';
import { AbhaBadge } from './AbhaBadge';
import { VitalsSliders } from './VitalsSliders';
import { ProtocolChecklist } from './ProtocolChecklist';
import { HospitalScanner } from './HospitalScanner';
import { Vitals, TriageResult, ProtocolItem, ReferralStatus } from '../../types';

interface PhcTriageColumnProps {
  expandedCol: number | null;
  onToggleExpand: () => void;
  selectedPresetKey: string;
  onSelectPreset: (key: string) => void;
  isRecordingVoice: boolean;
  voiceTranscriptText: string;
  onSimulateVoice: () => void;
  abhaId: string;
  patientName: string;
  isUnconsciousNoAadhaar: boolean;
  onToggleUnconscious: (val: boolean) => void;
  vitals: Vitals;
  triageResult: TriageResult;
  onChangeVitals: (v: Vitals) => void;
  protocols: ProtocolItem[];
  completedProtocolsCount: number;
  onToggleProtocol: (id: string) => void;
  selectedHospitalId: string;
  referralStatus: ReferralStatus;
  handshakeTimer: number;
  smsFallbackMode: boolean;
  smsPayloadString: string;
  onSelectHospital: (id: string) => void;
  onToggleSmsFallback: (val: boolean) => void;
  onBroadcastReferral: () => void;
}

export const PhcTriageColumn: React.FC<PhcTriageColumnProps> = ({
  expandedCol,
  onToggleExpand,
  selectedPresetKey,
  onSelectPreset,
  isRecordingVoice,
  voiceTranscriptText,
  onSimulateVoice,
  abhaId,
  patientName,
  isUnconsciousNoAadhaar,
  onToggleUnconscious,
  vitals,
  triageResult,
  onChangeVitals,
  protocols,
  completedProtocolsCount,
  onToggleProtocol,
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
    <section className="bg-slate-900/90 border border-slate-800 rounded-2xl flex flex-col overflow-hidden shadow-xl">
      {/* Column Header */}
      <div className="bg-gradient-to-r from-slate-900 via-slate-800 to-slate-900 px-4 py-3 border-b border-slate-700/80 flex items-center justify-between">
        <div className="flex items-center gap-2.5">
          <div className="p-2 rounded-lg bg-cyan-500/15 border border-cyan-500/30 text-cyan-400">
            <Stethoscope className="w-5 h-5" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <span className="text-[10px] font-bold uppercase tracking-wider px-1.5 py-0.5 rounded bg-cyan-500/20 text-cyan-300">
                Node 01 // Rural PHC
              </span>
              <span className="text-[11px] text-slate-400 font-mono">PHC-CHAKRATA-UK</span>
            </div>
            <h2 className="text-sm font-bold text-white">Rural Medical Officer Triage App</h2>
          </div>
        </div>
        <button
          onClick={onToggleExpand}
          className="p-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300"
          title="Toggle Full Width"
        >
          {expandedCol === 1 ? <Minimize2 className="w-4 h-4" /> : <Maximize2 className="w-4 h-4" />}
        </button>
      </div>

      <div className="p-4 space-y-4 flex-1 overflow-y-auto">
        <PresetSelector
          selectedPresetKey={selectedPresetKey}
          onSelectPreset={onSelectPreset}
        />

        <VoiceToTriage
          isRecordingVoice={isRecordingVoice}
          voiceTranscriptText={voiceTranscriptText}
          onSimulateVoice={onSimulateVoice}
        />

        <AbhaBadge
          abhaId={abhaId}
          patientName={patientName}
          isUnconsciousNoAadhaar={isUnconsciousNoAadhaar}
          onToggleUnconscious={onToggleUnconscious}
        />

        <VitalsSliders
          vitals={vitals}
          triageResult={triageResult}
          onChangeVitals={onChangeVitals}
        />

        <ProtocolChecklist
          protocols={protocols}
          completedCount={completedProtocolsCount}
          onToggleProtocol={onToggleProtocol}
        />

        <HospitalScanner
          selectedHospitalId={selectedHospitalId}
          referralStatus={referralStatus}
          handshakeTimer={handshakeTimer}
          smsFallbackMode={smsFallbackMode}
          smsPayloadString={smsPayloadString}
          onSelectHospital={onSelectHospital}
          onToggleSmsFallback={onToggleSmsFallback}
          onBroadcastReferral={onBroadcastReferral}
        />
      </div>
    </section>
  );
};

