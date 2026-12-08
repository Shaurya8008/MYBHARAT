import { useState, useEffect } from 'react';
import { EMERGENCY_PRESETS } from '../constants/presets';
import { calculateTriageSeverity, playMedicalAlertSound, generatePacketHash, generateSmsPayload } from '../utils';
import { Vitals, TransitLog, HospitalInventory, ReferralStatus, ProtocolItem, ErPrepItem } from '../types';

export function useEmergencyState() {
  const [activeStep, setActiveStep] = useState<number>(1);
  const [expandedCol, setExpandedCol] = useState<number | null>(null);

  // Column 1: Rural PHC State
  const [selectedPresetKey, setSelectedPresetKey] = useState<string>('snakebite');
  const [vitals, setVitals] = useState<Vitals>(EMERGENCY_PRESETS.snakebite.vitals);
  const [complaint, setComplaint] = useState<string>(EMERGENCY_PRESETS.snakebite.complaint);
  const [patientName, setPatientName] = useState<string>(EMERGENCY_PRESETS.snakebite.patientName);
  const [protocols, setProtocols] = useState<ProtocolItem[]>(EMERGENCY_PRESETS.snakebite.protocols);
  const [abhaId, setAbhaId] = useState<string>('TEMP-ABHA-2026-8942');
  const [isUnconsciousNoAadhaar, setIsUnconsciousNoAadhaar] = useState<boolean>(true);
  const [isRecordingVoice, setIsRecordingVoice] = useState<boolean>(false);
  const [voiceTranscriptText, setVoiceTranscriptText] = useState<string>('');
  const [smsFallbackMode, setSmsFallbackMode] = useState<boolean>(false);
  const [selectedHospitalId, setSelectedHospitalId] = useState<string>('h1');

  // Step 2: Referral & Handshake Lock State
  const [referralStatus, setReferralStatus] = useState<ReferralStatus>('IDLE');
  const [handshakeTimer, setHandshakeTimer] = useState<number>(90);
  const [handshakeTimestamp, setHandshakeTimestamp] = useState<string | null>(null);
  const [hospitalInventory, setHospitalInventory] = useState<HospitalInventory>({
    traumaBeds: 3,
    ventilators: 2,
    asvVials: 30,
    bloodUnits: 8,
  });

  // Column 2: Ambulance In-Transit & Offline Sync State
  const [etaMinutes, setEtaMinutes] = useState<number>(42);
  const [isOfflineZone, setIsOfflineZone] = useState<boolean>(false);
  const [syncedLogs, setSyncedLogs] = useState<TransitLog[]>(EMERGENCY_PRESETS.snakebite.defaultTransitLogs);
  const [offlineQueue, setOfflineQueue] = useState<TransitLog[]>([]);
  const [syncBurstNotification, setSyncBurstNotification] = useState<string | null>(null);
  const [newLogNote, setNewLogNote] = useState<string>('Atropine 0.6mg IV + O2 @ 12L/min');
  const [newLogBP, setNewLogBP] = useState<string>('88/58');
  const [newLogSpo2, setNewLogSpo2] = useState<number>(93);
  const [newLogPulse, setNewLogPulse] = useState<number>(114);

  // Column 3: District Hospital ER Command Center State
  const [erPrepItems, setErPrepItems] = useState<ErPrepItem[]>(EMERGENCY_PRESETS.snakebite.erPrepItems);
  const [hooterActive, setHooterActive] = useState<boolean>(false);
  const [hooterAcknowledged, setHooterAcknowledged] = useState<boolean>(false);
  const [audioMuted, setAudioMuted] = useState<boolean>(false);
  const [showHandoverModal, setShowHandoverModal] = useState<boolean>(false);

  const triageResult = calculateTriageSeverity(vitals);
  const currentPreset = EMERGENCY_PRESETS[selectedPresetKey] || EMERGENCY_PRESETS.snakebite;

  // Handshake Countdown Timer
  useEffect(() => {
    if (referralStatus !== 'BROADCASTING') return;
    const timer = setInterval(() => {
      setHandshakeTimer((prev) => (prev > 1 ? prev - 1 : 90));
    }, 1000);
    return () => clearInterval(timer);
  }, [referralStatus]);

  // 15-Minute Pre-Alert Hooter Trigger
  useEffect(() => {
    if (etaMinutes <= 15 && etaMinutes > 0 && referralStatus === 'LOCKED' && !hooterAcknowledged) {
      if (!hooterActive) {
        setHooterActive(true);
        setActiveStep(4);
        playMedicalAlertSound('hooter', audioMuted);
      }
    } else if (etaMinutes > 15) {
      setHooterActive(false);
      setHooterAcknowledged(false);
    }
  }, [etaMinutes, referralStatus, hooterAcknowledged, hooterActive, audioMuted]);

  // Periodic Chime while hooter is active
  useEffect(() => {
    if (!hooterActive || hooterAcknowledged) return;
    const interval = setInterval(() => {
      playMedicalAlertSound('hooter', audioMuted);
    }, 4000);
    return () => clearInterval(interval);
  }, [hooterActive, hooterAcknowledged, audioMuted]);

  const handleSelectPreset = (key: string) => {
    const preset = EMERGENCY_PRESETS[key];
    if (!preset) return;
    setSelectedPresetKey(key);
    setVitals(preset.vitals);
    setComplaint(preset.complaint);
    setPatientName(preset.patientName);
    setProtocols(preset.protocols);
    setErPrepItems(preset.erPrepItems);
    setSyncedLogs(preset.defaultTransitLogs);
    setOfflineQueue([]);
    setVoiceTranscriptText('');
    const randomNum = Math.floor(1000 + Math.random() * 9000);
    setAbhaId(`TEMP-ABHA-2026-${randomNum}`);
  };

  const handleSimulateVoiceToTriage = () => {
    if (isRecordingVoice) return;
    setIsRecordingVoice(true);
    setVoiceTranscriptText('Listening (Hinglish Medical NLP)...');

    setTimeout(() => {
      setVoiceTranscriptText(currentPreset.voiceTranscript);
      setVitals(currentPreset.vitals);
      setComplaint(currentPreset.complaint);
      setIsRecordingVoice(false);
      playMedicalAlertSound('lock', audioMuted);
    }, 1800);
  };

  const toggleProtocolItem = (id: string) => {
    setProtocols((prev) =>
      prev.map((item) => (item.id === id ? { ...item, done: !item.done } : item))
    );
  };

  const toggleErPrepItem = (id: string) => {
    setErPrepItems((prev) =>
      prev.map((item) => (item.id === id ? { ...item, done: !item.done } : item))
    );
  };

  const handleBroadcastReferral = () => {
    setReferralStatus('BROADCASTING');
    setHandshakeTimer(90);
    setActiveStep(2);
    playMedicalAlertSound('lock', audioMuted);
  };

  const handleAcceptAndLockBed = () => {
    setReferralStatus('LOCKED');
    const nowStr = new Date().toLocaleTimeString('en-IN', { hour12: false });
    setHandshakeTimestamp(nowStr);
    setHospitalInventory({
      traumaBeds: 2,
      ventilators: 1,
      asvVials: selectedPresetKey === 'snakebite' ? 20 : 30,
      bloodUnits: selectedPresetKey === 'polytrauma' || selectedPresetKey === 'pph' ? 4 : 8,
    });
    setActiveStep(3);
    playMedicalAlertSound('sync', audioMuted);
  };

  const handleToggleOfflineMode = (forceState?: boolean) => {
    const nextOfflineState = typeof forceState === 'boolean' ? forceState : !isOfflineZone;
    setIsOfflineZone(nextOfflineState);

    // If switching from OFFLINE back to ONLINE and we have queued packets -> Burst sync!
    if (!nextOfflineState && offlineQueue.length > 0) {
      const count = offlineQueue.length;
      const flushedLogs: TransitLog[] = offlineQueue.map((item) => ({
        ...item,
        source: 'BURST_SYNCED',
      }));
      setSyncedLogs((prev) => [...flushedLogs, ...prev]);
      setOfflineQueue([]);
      setSyncBurstNotification(
        `100% Data Integrity Verified — ${count} Offline SQLite Packet(s) Auto-Synced via WebSockets (0 Logs Lost)`
      );
      playMedicalAlertSound('sync', audioMuted);
      setTimeout(() => {
        setSyncBurstNotification(null);
      }, 6000);
    }
  };

  const handleAddParamedicLog = (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    const parts = newLogBP.split('/');
    const sys = parseInt(parts[0], 10) || vitals.sysBP;
    const dia = parseInt(parts[1], 10) || vitals.diaBP;
    const timeStr = new Date().toLocaleTimeString('en-IN', { hour12: false });
    const randomHash = generatePacketHash();

    const packet: TransitLog = {
      id: 'log-' + Date.now() + '-' + Math.random().toString(36).substring(2, 5),
      time: timeStr,
      etaAtLog: etaMinutes,
      sysBP: sys,
      diaBP: dia,
      pulse: Number(newLogPulse),
      spo2: Number(newLogSpo2),
      note: newLogNote || 'Vitals logged in-transit by Paramedic.',
      hash: randomHash,
      source: isOfflineZone ? 'OFFLINE_SQLITE' : 'ONLINE',
    };

    if (isOfflineZone) {
      setOfflineQueue((prev) => [packet, ...prev]);
    } else {
      setSyncedLogs((prev) => [packet, ...prev]);
      playMedicalAlertSound('lock', audioMuted);
    }
  };

  const handleQuickTransitJump = (targetEta: number, makeOffline = false) => {
    if (referralStatus === 'IDLE') {
      // Auto-lock bed if user jumps directly to Step 3/4 during demo
      setReferralStatus('LOCKED');
      setHandshakeTimestamp(new Date().toLocaleTimeString('en-IN', { hour12: false }));
      setHospitalInventory({
        traumaBeds: 2,
        ventilators: 1,
        asvVials: selectedPresetKey === 'snakebite' ? 20 : 30,
        bloodUnits: 4,
      });
    }
    setEtaMinutes(targetEta);

    if (makeOffline) {
      setIsOfflineZone(true);
      setActiveStep(3);
      if (offlineQueue.length === 0) {
        const blindSpotPacket: TransitLog = {
          id: 'log-blind-' + Date.now(),
          time: new Date().toLocaleTimeString('en-IN', { hour12: false }),
          etaAtLog: targetEta,
          sysBP: vitals.sysBP + 4,
          diaBP: vitals.diaBP + 4,
          pulse: vitals.pulse - 6,
          spo2: Math.min(98, vitals.spo2 + 3),
          note: '[Highway Blind-Spot Log] O2 saturation improving on 10L NRBM; IV fluid bolus 500ml infused.',
          hash: generatePacketHash(),
          source: 'OFFLINE_SQLITE',
        };
        setOfflineQueue([blindSpotPacket]);
      }
    } else {
      if (isOfflineZone) {
        handleToggleOfflineMode(false);
      }
      if (targetEta <= 15 && targetEta > 0) {
        setActiveStep(4);
        setHooterAcknowledged(false);
        setHooterActive(true);
        playMedicalAlertSound('hooter', audioMuted);
      } else if (targetEta === 0) {
        setActiveStep(4);
        setHooterActive(false);
        setErPrepItems((prev) => prev.map((i) => ({ ...i, done: true })));
      } else {
        setActiveStep(3);
      }
    }
  };

  const handleResetDemo = () => {
    setActiveStep(1);
    setReferralStatus('IDLE');
    setHandshakeTimer(90);
    setHandshakeTimestamp(null);
    setHospitalInventory({
      traumaBeds: 3,
      ventilators: 2,
      asvVials: 30,
      bloodUnits: 8,
    });
    setEtaMinutes(42);
    setIsOfflineZone(false);
    setOfflineQueue([]);
    setSyncBurstNotification(null);
    setHooterActive(false);
    setHooterAcknowledged(false);
    handleSelectPreset(selectedPresetKey);
  };

  const smsPayloadString = generateSmsPayload(
    triageResult.level,
    abhaId,
    selectedPresetKey,
    vitals
  );

  const completedProtocolsCount = protocols.filter((p) => p.done).length;
  const completedErPrepCount = erPrepItems.filter((e) => e.done).length;
  const transitProgressPercent = Math.min(100, Math.max(0, Math.round(((45 - etaMinutes) / 45) * 100)));

  return {
    // State
    activeStep,
    expandedCol,
    selectedPresetKey,
    vitals,
    complaint,
    patientName,
    protocols,
    abhaId,
    isUnconsciousNoAadhaar,
    isRecordingVoice,
    voiceTranscriptText,
    smsFallbackMode,
    selectedHospitalId,
    referralStatus,
    handshakeTimer,
    handshakeTimestamp,
    hospitalInventory,
    etaMinutes,
    isOfflineZone,
    syncedLogs,
    offlineQueue,
    syncBurstNotification,
    newLogNote,
    newLogBP,
    newLogSpo2,
    newLogPulse,
    erPrepItems,
    hooterActive,
    hooterAcknowledged,
    audioMuted,
    showHandoverModal,
    triageResult,
    currentPreset,
    smsPayloadString,
    completedProtocolsCount,
    completedErPrepCount,
    transitProgressPercent,

    // Setters & Actions
    setActiveStep,
    setExpandedCol,
    setVitals,
    setComplaint,
    setPatientName,
    setProtocols,
    setAbhaId,
    setIsUnconsciousNoAadhaar,
    setSmsFallbackMode,
    setSelectedHospitalId,
    setAudioMuted,
    setShowHandoverModal,
    setHooterAcknowledged,
    setNewLogNote,
    setNewLogBP,
    setNewLogSpo2,
    setNewLogPulse,
    setEtaMinutes,

    // Handlers
    handleSelectPreset,
    handleSimulateVoiceToTriage,
    toggleProtocolItem,
    toggleErPrepItem,
    handleBroadcastReferral,
    handleAcceptAndLockBed,
    handleToggleOfflineMode,
    handleAddParamedicLog,
    handleQuickTransitJump,
    handleResetDemo,
  };
}

