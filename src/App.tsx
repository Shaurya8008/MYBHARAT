import React from 'react';
import { useEmergencyState } from './hooks/useEmergencyState';
import { Header } from './components/layout/Header';
import { PhcTriageColumn } from './components/triage/PhcTriageColumn';
import { AmbulanceTransitColumn } from './components/transit/AmbulanceTransitColumn';
import { ErCommandColumn } from './components/hospital/ErCommandColumn';
import { HandoverModal } from './components/modals/HandoverModal';
import { WORKFLOW_STEPS } from './constants/steps';

export default function App() {
  const state = useEmergencyState();

  const handleStepNavigatorClick = (stepNum: number) => {
    state.setActiveStep(stepNum);
    const stepDef = WORKFLOW_STEPS.find((s) => s.step === stepNum);
    if (stepDef?.targetEta !== undefined) {
      if (stepNum === 3) {
        state.handleQuickTransitJump(stepDef.targetEta, true);
      } else {
        state.handleQuickTransitJump(stepDef.targetEta, false);
      }
    } else if (stepNum === 2) {
      state.handleBroadcastReferral();
    }
  };

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 font-sans selection:bg-cyan-500 selection:text-slate-950 flex flex-col">
      {/* Top Command Bar & USP Telemetry Metrics */}
      <Header
        activeStep={state.activeStep}
        expandedCol={state.expandedCol}
        audioMuted={state.audioMuted}
        onToggleAudio={() => state.setAudioMuted(!state.audioMuted)}
        onResetDemo={state.handleResetDemo}
        onOpenHandoverModal={() => state.setShowHandoverModal(true)}
        onStepSelect={handleStepNavigatorClick}
        onSetExpandedCol={state.setExpandedCol}
      />

      {/* Main 3-Column Live Command Center Workspace */}
      <main className="flex-1 max-w-[1800px] w-full mx-auto p-3 lg:p-4">
        <div
          className={`grid gap-4 ${
            state.expandedCol ? 'grid-cols-1 max-w-4xl mx-auto' : 'grid-cols-1 lg:grid-cols-3'
          }`}
        >
          {/* Column 1: Rural PHC Triage & Stabilization App (Step 1 & Step 2) */}
          {(state.expandedCol === null || state.expandedCol === 1) && (
            <PhcTriageColumn
              expandedCol={state.expandedCol}
              onToggleExpand={() => state.setExpandedCol(state.expandedCol === 1 ? null : 1)}
              selectedPresetKey={state.selectedPresetKey}
              onSelectPreset={state.handleSelectPreset}
              isRecordingVoice={state.isRecordingVoice}
              voiceTranscriptText={state.voiceTranscriptText}
              onSimulateVoice={state.handleSimulateVoiceToTriage}
              abhaId={state.abhaId}
              patientName={state.patientName}
              isUnconsciousNoAadhaar={state.isUnconsciousNoAadhaar}
              onToggleUnconscious={state.setIsUnconsciousNoAadhaar}
              vitals={state.vitals}
              triageResult={state.triageResult}
              onChangeVitals={state.setVitals}
              protocols={state.protocols}
              completedProtocolsCount={state.completedProtocolsCount}
              onToggleProtocol={state.toggleProtocolItem}
              selectedHospitalId={state.selectedHospitalId}
              referralStatus={state.referralStatus}
              handshakeTimer={state.handshakeTimer}
              smsFallbackMode={state.smsFallbackMode}
              smsPayloadString={state.smsPayloadString}
              onSelectHospital={state.setSelectedHospitalId}
              onToggleSmsFallback={state.setSmsFallbackMode}
              onBroadcastReferral={state.handleBroadcastReferral}
            />
          )}

          {/* Column 2: Ambulance In-Transit & Offline Blind-Spot Simulator (Step 3) */}
          {(state.expandedCol === null || state.expandedCol === 2) && (
            <AmbulanceTransitColumn
              expandedCol={state.expandedCol}
              onToggleExpand={() => state.setExpandedCol(state.expandedCol === 2 ? null : 2)}
              isOfflineZone={state.isOfflineZone}
              onToggleOffline={() => state.handleToggleOfflineMode()}
              syncBurstNotification={state.syncBurstNotification}
              etaMinutes={state.etaMinutes}
              transitProgressPercent={state.transitProgressPercent}
              onChangeEta={state.setEtaMinutes}
              onQuickTransitJump={state.handleQuickTransitJump}
              newLogBP={state.newLogBP}
              newLogSpo2={state.newLogSpo2}
              newLogPulse={state.newLogPulse}
              newLogNote={state.newLogNote}
              onChangeBP={state.setNewLogBP}
              onChangeSpo2={state.setNewLogSpo2}
              onChangePulse={state.setNewLogPulse}
              onChangeNote={state.setNewLogNote}
              onSubmitLog={state.handleAddParamedicLog}
              offlineQueue={state.offlineQueue}
              onAutoSyncAll={() => state.handleToggleOfflineMode(false)}
            />
          )}

          {/* Column 3: District Hospital ER Command Center (Step 2 & Step 4) */}
          {(state.expandedCol === null || state.expandedCol === 3) && (
            <ErCommandColumn
              expandedCol={state.expandedCol}
              onToggleExpand={() => state.setExpandedCol(state.expandedCol === 3 ? null : 3)}
              hooterActive={state.hooterActive}
              hooterAcknowledged={state.hooterAcknowledged}
              etaMinutes={state.etaMinutes}
              currentPreset={state.currentPreset}
              onSilenceHooter={() => state.setHooterAcknowledged(true)}
              hospitalInventory={state.hospitalInventory}
              referralStatus={state.referralStatus}
              handshakeTimer={state.handshakeTimer}
              handshakeTimestamp={state.handshakeTimestamp}
              abhaId={state.abhaId}
              patientName={state.patientName}
              isOfflineZone={state.isOfflineZone}
              completedProtocolsCount={state.completedProtocolsCount}
              protocolsCount={state.protocols.length}
              syncedLogs={state.syncedLogs}
              erPrepItems={state.erPrepItems}
              completedErPrepCount={state.completedErPrepCount}
              onToggleErPrep={state.toggleErPrepItem}
              onOpenHandoverModal={() => state.setShowHandoverModal(true)}
              onSimulateBroadcast={state.handleBroadcastReferral}
              onAcceptAndLockBed={state.handleAcceptAndLockBed}
            />
          )}
        </div>
      </main>

      {/* Unified ABHA Golden-Hour Handover Modal */}
      <HandoverModal
        isOpen={state.showHandoverModal}
        onClose={() => state.setShowHandoverModal(false)}
        abhaId={state.abhaId}
        triageResult={state.triageResult}
        protocols={state.protocols}
        syncedLogs={state.syncedLogs}
      />
    </div>
  );
}
