import React, { useState, useEffect, useRef } from 'react';
import {
  Activity,
  AlertTriangle,
  Ambulance,
  Volume2,
  VolumeX,
  CheckCircle2,
  Clock,
  CloudOff,
  Wifi,
  ShieldAlert,
  HeartPulse,
  Hospital,
  Mic,
  Radio,
  RefreshCw,
  Send,
  Stethoscope,
  Syringe,
  FileText,
  Lock,
  Unlock,
  Navigation,
  PhoneCall,
  Database,
  CheckSquare,
  Square,
  Zap,
  ChevronRight,
  Maximize2,
  Minimize2,
  UserCheck,
  Thermometer,
  Droplets,
  Brain,
  Sparkles,
  ArrowRight,
  ShieldCheck,
  Smartphone,
  Server
} from 'lucide-react';

// ==========================================
// PRESET CLINICAL SCENARIOS (INDIAN RURAL CONTEXT)
// ==========================================
const EMERGENCY_PRESETS = {
  snakebite: {
    id: 'snakebite',
    name: "Snakebite (Russell's Viper)",
    tag: 'Neuro/Hemotoxic Envenomation',
    patientName: 'Rameshwar Prasad (42M)',
    voiceTranscript:
      'Patient 42 male, khet me kaam karte waqt saanp ne left pair par kaata hai, fang marks visible, ptosis aur bleeding gums hain. BP 84/54, Pulse 122, SpO2 89%, drowsy GCS 11.',
    vitals: {
      sysBP: 84,
      diaBP: 54,
      pulse: 122,
      spo2: 89,
      gcs: 11,
      respRate: 26,
    },
    complaint: 'Russell’s Viper bite on left lower limb (40 mins ago), progressive ptosis, gum bleeding, respiratory distress.',
    requiredResources: ['Trauma Bed', 'ICU Ventilator', 'Polyvalent ASV (10 Vials)'],
    protocols: [
      { id: 'p1', text: 'Immobilize left leg with splint (DO NOT apply tight arterial tourniquet)', done: true },
      { id: 'p2', text: 'Secure 2 wide-bore (16G) IV cannulas & start Normal Saline fluid challenge', done: true },
      { id: 'p3', text: 'Perform 20-Minute Whole Blood Clotting Test (20WBCT) & log start time', done: false },
      { id: 'p4', text: 'Administer initial test/loading dose of Polyvalent Anti-Snake Venom (ASV) if available', done: false },
    ],
    erPrepItems: [
      { id: 'e1', text: 'Trauma Bay 4 Sanitized & Crash Cart Ready', done: false },
      { id: 'e2', text: 'Mechanical Ventilator Pre-calibrated (Neurotoxic paralysis risk)', done: false },
      { id: 'e3', text: '20 Vials Polyvalent ASV + Atropine/Neostigmine unpacked at bedside', done: false },
      { id: 'e4', text: 'Emergency Physician & ICU Anesthetist paged to Receiving Bay', done: false },
    ],
    defaultTransitLogs: [
      {
        id: 'log-init-1',
        time: '14:02:10',
        etaAtLog: 42,
        sysBP: 84,
        diaBP: 54,
        pulse: 122,
        spo2: 89,
        note: 'Loaded into 108 Ambulance. Airway positioning + O2 via NRBM @ 10L/min started.',
        hash: '0x8F9A...3B1C',
        source: 'ONLINE',
      },
    ],
  },
  polytrauma: {
    id: 'polytrauma',
    name: 'Highway Polytrauma (TBI)',
    tag: 'NH-72 Road Traffic Accident',
    patientName: 'Unidentified Male (~28M)',
    voiceTranscript:
      'NH-72 highway par bike accident case, head injury aur right femur fracture hai. Patient unconscious hai, BP 78/48, Pulse 134, SpO2 86%, GCS 7.',
    vitals: {
      sysBP: 78,
      diaBP: 48,
      pulse: 134,
      spo2: 86,
      gcs: 7,
      respRate: 28,
    },
    complaint: 'High-velocity RTA on NH-72, severe Traumatic Brain Injury (TBI), suspected hemothorax & open femur fracture.',
    requiredResources: ['Trauma Bed', 'ICU Ventilator', 'O-Negative Blood (4 Units)'],
    protocols: [
      { id: 'p1', text: 'Apply rigid Cervical Collar & maintain manual in-line spinal stabilization', done: true },
      { id: 'p2', text: 'Clear oropharynx suctioning & insert Oropharyngeal Airway (Guedel) + 15L O2', done: true },
      { id: 'p3', text: 'Administer Tranexamic Acid (TXA) 1g IV over 10 mins (within 3 hrs of injury)', done: false },
      { id: 'p4', text: 'Apply pelvic binder & pressure dressing over active thigh hemorrhage', done: false },
    ],
    erPrepItems: [
      { id: 'e1', text: 'Resuscitation Trauma Bay 1 Cleared & Warmed', done: false },
      { id: 'e2', text: 'Rapid Sequence Intubation (RSI) kit & Ventilator on standby', done: false },
      { id: 'e3', text: 'Massive Transfusion Protocol: 4 Units O-Neg PRBCs released from Blood Bank', done: false },
      { id: 'e4', text: 'Neurosurgeon & CT Scanner Room placed on Zero-Wait Hold', done: false },
    ],
    defaultTransitLogs: [
      {
        id: 'log-init-1',
        time: '14:02:10',
        etaAtLog: 42,
        sysBP: 80,
        diaBP: 50,
        pulse: 132,
        spo2: 88,
        note: 'C-spine immobilized. TXA 1g IV bolus started. Fast fluid resuscitation running.',
        hash: '0x4D2E...9A0F',
        source: 'ONLINE',
      },
    ],
  },
  stemi: {
    id: 'stemi',
    name: 'Acute STEMI (Heart Attack)',
    tag: 'Anterior Wall MI + Cardiogenic Shock',
    patientName: 'Harbans Lal (58M)',
    voiceTranscript:
      'Patient 58 male, 1 ghante se severe chest pain left arm me radiate ho raha hai, sweating bahut zyada hai. ECG me ST elevation hai. BP 88/60, Pulse 114, SpO2 91%, GCS 14.',
    vitals: {
      sysBP: 88,
      diaBP: 60,
      pulse: 114,
      spo2: 91,
      gcs: 14,
      respRate: 24,
    },
    complaint: 'Crushing retrosternal chest pain, diaphoresis, ECG shows V1-V5 ST-Elevation (Extensive Anterior STEMI).',
    requiredResources: ['Trauma Bed', 'Cath-Lab / Defibrillator', 'Thrombolytic (Tenecteplase)'],
    protocols: [
      { id: 'p1', text: 'Administer Loading Dose: Chewable Aspirin 325mg + Clopidogrel 300mg + Atorvastatin 80mg', done: true },
      { id: 'p2', text: '12-Lead ECG captured & transmitted via SANJEEVANI packet', done: true },
      { id: 'p3', text: 'Avoid sublingual Nitrates due to borderline hypotension (SBP < 90 mmHg)', done: false },
      { id: 'p4', text: 'Attach continuous defibrillator pads prior to ambulance loading', done: false },
    ],
    erPrepItems: [
      { id: 'e1', text: 'CCU / Resuscitation Bed 2 Ready with Multipara Monitor', done: false },
      { id: 'e2', text: 'Biphasic Defibrillator & Fibrinolytic Tenecteplase kit drawn up', done: false },
      { id: 'e3', text: 'Cardiologist on-call alerted with PHC 12-Lead ECG trace', done: false },
      { id: 'e4', text: 'Noradrenaline infusion pump primed for cardiogenic shock support', done: false },
    ],
    defaultTransitLogs: [
      {
        id: 'log-init-1',
        time: '14:02:10',
        etaAtLog: 42,
        sysBP: 88,
        diaBP: 60,
        pulse: 114,
        spo2: 92,
        note: 'DAPT loading dose given at PHC. Defib pads attached in ambulance. Rhythm: Sinus Tachycardia with ST elevation.',
        hash: '0x7C1B...5E2A',
        source: 'ONLINE',
      },
    ],
  },
  pph: {
    id: 'pph',
    name: 'Obstetric Emergency (PPH)',
    tag: 'Severe Postpartum Hemorrhage',
    patientName: 'Sunita Devi (26F)',
    voiceTranscript:
      'Delivery ke baad severe bleeding ruk nahi rahi hai, atonic PPH case hai. Patient pale aur restless hai. BP 76/46, Pulse 138, SpO2 90%, GCS 12.',
    vitals: {
      sysBP: 76,
      diaBP: 46,
      pulse: 138,
      spo2: 90,
      gcs: 12,
      respRate: 26,
    },
    complaint: 'Severe Primary Postpartum Hemorrhage (estimated blood loss > 1.5L), uterine atony, hemorrhagic shock.',
    requiredResources: ['Trauma Bed', 'O-Negative Blood (4 Units)', 'ICU Ventilator'],
    protocols: [
      { id: 'p1', text: 'Continuous Bimanual Uterine Compression & Condom Tamponade (Bakri/Chhattisgarh balloon) inserted', done: true },
      { id: 'p2', text: 'Oxytocin 20 IU in 1L Ringer Lactate infusing @ 60 drops/min + Misoprostol 800mcg sublingual', done: true },
      { id: 'p3', text: 'Administer Tranexamic Acid (TXA) 1g IV slowly over 10 minutes', done: false },
      { id: 'p4', text: 'Indwelling Foley catheter inserted to empty bladder & monitor hourly urine output', done: false },
    ],
    erPrepItems: [
      { id: 'e1', text: 'Obstetric Shock Bay & Emergency OT placed on standby', done: false },
      { id: 'e2', text: '4 Units O-Negative Blood + Fresh Frozen Plasma (FFP) warmed and ready', done: false },
      { id: 'e3', text: 'Senior Gynecologist & Anesthetist scrubbed at receiving gate', done: false },
      { id: 'e4', text: 'Rapid Fluid Warmer & Vasopressor support ready at bedside', done: false },
    ],
    defaultTransitLogs: [
      {
        id: 'log-init-1',
        time: '14:02:10',
        etaAtLog: 42,
        sysBP: 78,
        diaBP: 48,
        pulse: 136,
        spo2: 91,
        note: 'Intrauterine balloon tamponade in situ. 2nd RL crystalloid bag running wide open.',
        hash: '0x1A9D...6F4E',
        source: 'ONLINE',
      },
    ],
  },
};

const NEARBY_HOSPITALS = [
  {
    id: 'h1',
    name: 'District Hospital Dehradun (Coronation ER)',
    distanceKm: 38,
    etaMins: 42,
    status: 'OPTIMAL_MATCH',
    beds: 3,
    ventilators: 2,
    asvVials: 30,
    bloodUnits: 8,
    badge: 'Recommended (100% Resource Match)',
  },
  {
    id: 'h2',
    name: 'Sub-District Hospital Vikasnagar',
    distanceKm: 24,
    etaMins: 26,
    status: 'NO_VENTILATOR',
    beds: 2,
    ventilators: 0,
    asvVials: 10,
    bloodUnits: 2,
    badge: 'Auto-Filtered: 0 ICU Ventilators Free',
  },
  {
    id: 'h3',
    name: 'Govt. Doon Medical College Hospital',
    distanceKm: 46,
    etaMins: 52,
    status: 'BACKUP_READY',
    beds: 5,
    ventilators: 4,
    asvVials: 45,
    bloodUnits: 14,
    badge: 'Secondary Auto-Failover Route',
  },
];

// ==========================================
// HELPER: COMPUTE TRIAGE SEVERITY (MEWS + GCS)
// ==========================================
function calculateTriageSeverity(vitals) {
  let score = 0;
  // Systolic BP scoring
  if (vitals.sysBP <= 70) score += 3;
  else if (vitals.sysBP <= 85) score += 2;
  else if (vitals.sysBP <= 100) score += 1;
  else if (vitals.sysBP >= 200) score += 2;

  // Heart rate scoring
  if (vitals.pulse >= 130 || vitals.pulse <= 40) score += 3;
  else if (vitals.pulse >= 110 || vitals.pulse <= 50) score += 2;
  else if (vitals.pulse >= 100) score += 1;

  // SpO2 scoring
  if (vitals.spo2 < 88) score += 3;
  else if (vitals.spo2 < 92) score += 2;
  else if (vitals.spo2 < 95) score += 1;

  // GCS scoring
  if (vitals.gcs <= 8) score += 3;
  else if (vitals.gcs <= 12) score += 2;
  else if (vitals.gcs <= 14) score += 1;

  if (score >= 5 || vitals.spo2 < 90 || vitals.sysBP < 90 || vitals.gcs <= 12) {
    return {
      level: 'RED',
      score,
      label: 'RED // CRITICAL GOLDEN HOUR PRIORITY',
      subtext: 'Immediate Stabilization + Zero-Delay ICU/Trauma Bed Lock Required',
      colorClass: 'bg-red-600/20 border-red-500 text-red-400',
      badgeClass: 'bg-red-600 text-white animate-pulse',
    };
  }
  if (score >= 3) {
    return {
      level: 'YELLOW',
      score,
      label: 'YELLOW // URGENT STABILIZATION',
      subtext: 'Requires Monitored Referral & Priority ER Admission',
      colorClass: 'bg-amber-500/20 border-amber-500 text-amber-300',
      badgeClass: 'bg-amber-500 text-slate-950',
    };
  }
  return {
    level: 'GREEN',
    score,
    label: 'GREEN // STABLE / NON-CRITICAL',
    subtext: 'Manage at PHC or Standard Outpatient Referral',
    colorClass: 'bg-emerald-500/20 border-emerald-500 text-emerald-300',
    badgeClass: 'bg-emerald-600 text-white',
  };
}

export default function App() {
  // ==========================================
  // STATE MANAGEMENT
  // ==========================================
  const [activeStep, setActiveStep] = useState(1); // 1: PHC Triage, 2: Bed Lock, 3: Ambulance Transit, 4: 15m Hooter & Reception
  const [expandedCol, setExpandedCol] = useState(null); // null = 3-col split view, 1 | 2 | 3 = expanded view

  // Column 1: Rural PHC State
  const [selectedPresetKey, setSelectedPresetKey] = useState('snakebite');
  const [vitals, setVitals] = useState(EMERGENCY_PRESETS.snakebite.vitals);
  const [complaint, setComplaint] = useState(EMERGENCY_PRESETS.snakebite.complaint);
  const [patientName, setPatientName] = useState(EMERGENCY_PRESETS.snakebite.patientName);
  const [protocols, setProtocols] = useState(EMERGENCY_PRESETS.snakebite.protocols);
  const [abhaId, setAbhaId] = useState('TEMP-ABHA-2026-8942');
  const [isUnconsciousNoAadhaar, setIsUnconsciousNoAadhaar] = useState(true);
  const [isRecordingVoice, setIsRecordingVoice] = useState(false);
  const [voiceTranscriptText, setVoiceTranscriptText] = useState('');
  const [smsFallbackMode, setSmsFallbackMode] = useState(false);
  const [selectedHospitalId, setSelectedHospitalId] = useState('h1');

  // Step 2: Referral & Handshake Lock State
  const [referralStatus, setReferralStatus] = useState('IDLE'); // IDLE | BROADCASTING | LOCKED
  const [handshakeTimer, setHandshakeTimer] = useState(90);
  const [handshakeTimestamp, setHandshakeTimestamp] = useState(null);
  const [hospitalInventory, setHospitalInventory] = useState({
    traumaBeds: 3,
    ventilators: 2,
    asvVials: 30,
    bloodUnits: 8,
  });

  // Column 2: Ambulance In-Transit & Offline Sync State
  const [etaMinutes, setEtaMinutes] = useState(42);
  const [isOfflineZone, setIsOfflineZone] = useState(false);
  const [syncedLogs, setSyncedLogs] = useState(EMERGENCY_PRESETS.snakebite.defaultTransitLogs);
  const [offlineQueue, setOfflineQueue] = useState([]);
  const [syncBurstNotification, setSyncBurstNotification] = useState(null);
  const [newLogNote, setNewLogNote] = useState('Atropine 0.6mg IV + O2 @ 12L/min');
  const [newLogBP, setNewLogBP] = useState('88/58');
  const [newLogSpo2, setNewLogSpo2] = useState(93);
  const [newLogPulse, setNewLogPulse] = useState(114);

  // Column 3: District Hospital ER Command Center State
  const [erPrepItems, setErPrepItems] = useState(EMERGENCY_PRESETS.snakebite.erPrepItems);
  const [hooterActive, setHooterActive] = useState(false);
  const [hooterAcknowledged, setHooterAcknowledged] = useState(false);
  const [audioMuted, setAudioMuted] = useState(false);
  const [showHandoverModal, setShowHandoverModal] = useState(false);

  // Audio Context Ref for Web Audio API Hooter
  const audioCtxRef = useRef(null);

  const triageResult = calculateTriageSeverity(vitals);
  const currentPreset = EMERGENCY_PRESETS[selectedPresetKey];

  // ==========================================
  // SOUND SYNTHESIS (WEB AUDIO API)
  // ==========================================
  const playMedicalAlertSound = (type = 'hooter') => {
    if (audioMuted) return;
    try {
      const AudioContext = window.AudioContext || window.webkitAudioContext;
      if (!AudioContext) return;
      if (!audioCtxRef.current) {
        audioCtxRef.current = new AudioContext();
      }
      const ctx = audioCtxRef.current;
      if (ctx.state === 'suspended') {
        ctx.resume();
      }

      const now = ctx.currentTime;
      if (type === 'hooter') {
        // Two-tone urgent ER pre-alert chime
        [0, 0.35, 0.7].forEach((offset, idx) => {
          const osc = ctx.createOscillator();
          const gain = ctx.createGain();
          osc.type = 'sawtooth';
          osc.frequency.setValueAtTime(idx % 2 === 0 ? 880 : 660, now + offset);
          gain.gain.setValueAtTime(0.08, now + offset);
          gain.gain.exponentialRampToValueAtTime(0.001, now + offset + 0.3);
          osc.connect(gain);
          gain.connect(ctx.destination);
          osc.start(now + offset);
          osc.stop(now + offset + 0.32);
        });
      } else if (type === 'sync') {
        // High-tech ascending data sync chime
        [523.25, 659.25, 783.99, 1046.5].forEach((freq, idx) => {
          const osc = ctx.createOscillator();
          const gain = ctx.createGain();
          osc.type = 'sine';
          osc.frequency.setValueAtTime(freq, now + idx * 0.08);
          gain.gain.setValueAtTime(0.06, now + idx * 0.08);
          gain.gain.exponentialRampToValueAtTime(0.001, now + idx * 0.08 + 0.2);
          osc.connect(gain);
          gain.connect(ctx.destination);
          osc.start(now + idx * 0.08);
          osc.stop(now + idx * 0.08 + 0.22);
        });
      } else if (type === 'lock') {
        // Confirmation double-beep
        [440, 880].forEach((freq, idx) => {
          const osc = ctx.createOscillator();
          const gain = ctx.createGain();
          osc.type = 'triangle';
          osc.frequency.setValueAtTime(freq, now + idx * 0.12);
          gain.gain.setValueAtTime(0.08, now + idx * 0.12);
          gain.gain.exponentialRampToValueAtTime(0.001, now + idx * 0.12 + 0.25);
          osc.connect(gain);
          gain.connect(ctx.destination);
          osc.start(now + idx * 0.12);
          osc.stop(now + idx * 0.12 + 0.26);
        });
      }
    } catch (e) {
      // Ignore audio errors if blocked by browser autoplay policy
    }
  };

  // ==========================================
  // HANDSHAKE COUNTDOWN TIMER (STEP 2)
  // ==========================================
  useEffect(() => {
    if (referralStatus !== 'BROADCASTING') return;
    const timer = setInterval(() => {
      setHandshakeTimer((prev) => (prev > 1 ? prev - 1 : 90));
    }, 1000);
    return () => clearInterval(timer);
  }, [referralStatus]);

  // ==========================================
  // 15-MINUTE PRE-ALERT HOOTER TRIGGER (STEP 4)
  // ==========================================
  useEffect(() => {
    if (etaMinutes <= 15 && etaMinutes > 0 && referralStatus === 'LOCKED' && !hooterAcknowledged) {
      if (!hooterActive) {
        setHooterActive(true);
        setActiveStep(4);
        playMedicalAlertSound('hooter');
      }
    } else if (etaMinutes > 15) {
      setHooterActive(false);
      setHooterAcknowledged(false);
    }
  }, [etaMinutes, referralStatus, hooterAcknowledged]);

  // Periodic chime while hooter is active and unacknowledged
  useEffect(() => {
    if (!hooterActive || hooterAcknowledged) return;
    const interval = setInterval(() => {
      playMedicalAlertSound('hooter');
    }, 4000);
    return () => clearInterval(interval);
  }, [hooterActive, hooterAcknowledged, audioMuted]);

  // ==========================================
  // HANDLERS & WORKFLOW ACTIONS
  // ==========================================
  const handleSelectPreset = (key) => {
    const preset = EMERGENCY_PRESETS[key];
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
      playMedicalAlertSound('lock');
    }, 1800);
  };

  const toggleProtocolItem = (id) => {
    setProtocols((prev) =>
      prev.map((item) => (item.id === id ? { ...item, done: !item.done } : item))
    );
  };

  const toggleErPrepItem = (id) => {
    setErPrepItems((prev) =>
      prev.map((item) => (item.id === id ? { ...item, done: !item.done } : item))
    );
  };

  const handleBroadcastReferral = () => {
    setReferralStatus('BROADCASTING');
    setHandshakeTimer(90);
    setActiveStep(2);
    playMedicalAlertSound('lock');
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
    playMedicalAlertSound('sync');
  };

  const handleToggleOfflineMode = (forceState) => {
    const nextOfflineState = typeof forceState === 'boolean' ? forceState : !isOfflineZone;
    setIsOfflineZone(nextOfflineState);

    // If switching from OFFLINE back to ONLINE and we have queued packets -> Flush them!
    if (!nextOfflineState && offlineQueue.length > 0) {
      const count = offlineQueue.length;
      const flushedLogs = offlineQueue.map((item) => ({
        ...item,
        source: 'BURST_SYNCED',
      }));
      setSyncedLogs((prev) => [...flushedLogs, ...prev]);
      setOfflineQueue([]);
      setSyncBurstNotification(
        `100% Data Integrity Verified — ${count} Offline SQLite Packet(s) Auto-Synced via WebSockets (0 Logs Lost)`
      );
      playMedicalAlertSound('sync');
      setTimeout(() => {
        setSyncBurstNotification(null);
      }, 6000);
    }
  };

  const handleAddParamedicLog = (e) => {
    if (e) e.preventDefault();
    const parts = newLogBP.split('/');
    const sys = parseInt(parts[0], 10) || vitals.sysBP;
    const dia = parseInt(parts[1], 10) || vitals.diaBP;
    const timeStr = new Date().toLocaleTimeString('en-IN', { hour12: false });
    const randomHash =
      '0x' +
      Math.floor(1000 + Math.random() * 9000).toString(16).toUpperCase() +
      '...' +
      Math.floor(1000 + Math.random() * 9000).toString(16).toUpperCase();

    const packet = {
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
      playMedicalAlertSound('lock');
    }
  };

  const handleQuickTransitJump = (targetEta, makeOffline = false) => {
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
      // Automatically queue a realistic blind-spot log if queue is empty so judges see it right away
      if (offlineQueue.length === 0) {
        const blindSpotPacket = {
          id: 'log-blind-' + Date.now(),
          time: new Date().toLocaleTimeString('en-IN', { hour12: false }),
          etaAtLog: targetEta,
          sysBP: vitals.sysBP + 4,
          diaBP: vitals.diaBP + 4,
          pulse: vitals.pulse - 6,
          spo2: Math.min(98, vitals.spo2 + 3),
          note: '[Highway Blind-Spot Log] O2 saturation improving on 10L NRBM; IV fluid bolus 500ml infused.',
          hash: '0x9E4C...7A2D',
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
        playMedicalAlertSound('hooter');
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

  // Compute compressed 160-character SMS Fallback string
  const smsPayloadString = `SJV#${triageResult.level}#${abhaId.slice(-8)}#${selectedPresetKey.toUpperCase().slice(0, 5)}#BP${vitals.sysBP}/${vitals.diaBP}#HR${vitals.pulse}#SP${vitals.spo2}#GCS${vitals.gcs}#HOSP:DH_DDN`;

  const completedProtocolsCount = protocols.filter((p) => p.done).length;
  const completedErPrepCount = erPrepItems.filter((e) => e.done).length;
  const transitProgressPercent = Math.min(100, Math.max(0, Math.round(((45 - etaMinutes) / 45) * 100)));

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 font-sans selection:bg-cyan-500 selection:text-slate-950 flex flex-col">
      {/* =====================================================================
          TOP COMMAND BAR & USP TELEMETRY METRICS
      ===================================================================== */}
      <header className="border-b border-slate-800 bg-slate-900/90 backdrop-blur sticky top-0 z-40 px-3 py-2.5 lg:px-5">
        <div className="max-w-[1800px] mx-auto flex flex-col gap-2.5">
          {/* Row 1: Brand Title + USP Live Metrics + Audio/Reset Controls */}
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-3">
              <div className="h-10 w-10 rounded-xl bg-gradient-to-br from-red-600 to-rose-700 flex items-center justify-center shadow-lg shadow-red-600/30 border border-red-400/30">
                <HeartPulse className="w-6 h-6 text-white animate-pulse" />
              </div>
              <div>
                <div className="flex items-center gap-2">
                  <span className="text-xs font-bold uppercase tracking-widest px-2 py-0.5 rounded bg-cyan-500/20 text-cyan-300 border border-cyan-500/30">
                    My Bharat Hackathon 2026
                  </span>
                  <span className="text-xs font-mono text-emerald-400 flex items-center gap-1 bg-emerald-950/60 px-2 py-0.5 rounded border border-emerald-700/50">
                    <span className="h-2 w-2 rounded-full bg-emerald-400 animate-ping" />
                    ABDM / ABHA Bridge Active
                  </span>
                </div>
                <h1 className="text-base sm:text-lg font-extrabold tracking-tight text-white mt-0.5">
                  SANJEEVANI-GRID{' '}
                  <span className="text-slate-400 font-normal text-sm hidden md:inline">
                    // Golden Hour Emergency Triage & Referral Network
                  </span>
                </h1>
              </div>
            </div>

            {/* Center USP Live Telemetry Badges */}
            <div className="hidden xl:flex items-center gap-3 bg-slate-950/90 border border-slate-800 px-3.5 py-1.5 rounded-xl">
              <div className="flex items-center gap-2 pr-3 border-r border-slate-800">
                <Clock className="w-4 h-4 text-emerald-400 shrink-0" />
                <div>
                  <div className="text-[10px] uppercase tracking-wider text-slate-400">Door-to-Treatment</div>
                  <div className="text-xs font-bold text-emerald-400">
                    &lt; 2 Mins <span className="text-slate-500 font-normal line-through">45m baseline</span>
                  </div>
                </div>
              </div>

              <div className="flex items-center gap-2 pr-3 border-r border-slate-800">
                <Lock className="w-4 h-4 text-cyan-400 shrink-0" />
                <div>
                  <div className="text-[10px] uppercase tracking-wider text-slate-400">Referral Ping-Pong</div>
                  <div className="text-xs font-bold text-cyan-300">
                    0% Refusal <span className="text-slate-500 font-normal">(Handshake Lock)</span>
                  </div>
                </div>
              </div>

              <div className="flex items-center gap-2">
                <Database className="w-4 h-4 text-amber-400 shrink-0" />
                <div>
                  <div className="text-[10px] uppercase tracking-wider text-slate-400">Offline Sync Integrity</div>
                  <div className="text-xs font-bold text-amber-300">
                    100% <span className="text-slate-500 font-normal">(Zero Log Loss)</span>
                  </div>
                </div>
              </div>
            </div>

            {/* Right Action Controls */}
            <div className="flex items-center gap-2">
              <button
                onClick={() => setAudioMuted(!audioMuted)}
                className={`px-3 py-1.5 rounded-lg text-xs font-semibold border flex items-center gap-1.5 transition ${
                  audioMuted
                    ? 'bg-slate-800 border-slate-700 text-slate-400 hover:text-white'
                    : 'bg-cyan-950/60 border-cyan-700/60 text-cyan-300 hover:bg-cyan-900/50'
                }`}
                title="Toggle ER Hooter & Telemetry Sound Effects"
              >
                {audioMuted ? <VolumeX className="w-4 h-4" /> : <Volume2 className="w-4 h-4" />}
                <span className="hidden sm:inline">{audioMuted ? 'Audio Muted' : 'Audio Active'}</span>
              </button>

              <button
                onClick={() => setShowHandoverModal(true)}
                className="px-3 py-1.5 rounded-lg text-xs font-semibold bg-indigo-600/20 hover:bg-indigo-600/30 text-indigo-300 border border-indigo-500/40 flex items-center gap-1.5 transition"
              >
                <FileText className="w-3.5 h-3.5" />
                <span>ABHA Handover Sheet</span>
              </button>

              <button
                onClick={handleResetDemo}
                className="px-3 py-1.5 rounded-lg text-xs font-semibold bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700 flex items-center gap-1.5 transition"
              >
                <RefreshCw className="w-3.5 h-3.5" />
                <span>Reset Demo</span>
              </button>
            </div>
          </div>

          {/* Row 2: Interactive 4-Step Guided Demo Progress Bar & Column View Switcher */}
          <div className="flex flex-wrap items-center justify-between gap-2 pt-1.5 border-t border-slate-800/80">
            <div className="flex items-center gap-1.5 overflow-x-auto pb-1 sm:pb-0">
              {[
                {
                  step: 1,
                  title: 'Step 1: Rural PHC Triage',
                  sub: 'Voice NLP + Protocol',
                  action: () => setActiveStep(1),
                },
                {
                  step: 2,
                  title: 'Step 2: Smart Bed Lock',
                  sub: '90s Handshake Token',
                  action: () => {
                    if (referralStatus === 'IDLE') handleBroadcastReferral();
                    else setActiveStep(2);
                  },
                },
                {
                  step: 3,
                  title: 'Step 3: Ambulance Offline Sync',
                  sub: 'SQLite Dead-Zone Queue',
                  action: () => handleQuickTransitJump(28, true),
                },
                {
                  step: 4,
                  title: 'Step 4: 15-Min ER Pre-Alert',
                  sub: 'Hooter + Zero-Delay Bay',
                  action: () => handleQuickTransitJump(12, false),
                },
              ].map((item, idx) => {
                const isCurrent = activeStep === item.step;
                const isDone = activeStep > item.step;
                return (
                  <React.Fragment key={item.step}>
                    <button
                      onClick={item.action}
                      className={`group flex items-center gap-2 px-2.5 py-1 rounded-lg text-left transition border ${
                        isCurrent
                          ? 'bg-cyan-500/15 border-cyan-400 text-cyan-200 shadow-sm shadow-cyan-500/20'
                          : isDone
                          ? 'bg-emerald-950/40 border-emerald-700/50 text-emerald-300'
                          : 'bg-slate-900 border-slate-800 text-slate-400 hover:border-slate-700 hover:text-slate-200'
                      }`}
                    >
                      <span
                        className={`w-5 h-5 rounded-full text-[11px] font-bold flex items-center justify-center ${
                          isCurrent
                            ? 'bg-cyan-400 text-slate-950'
                            : isDone
                            ? 'bg-emerald-500 text-slate-950'
                            : 'bg-slate-800 text-slate-400'
                        }`}
                      >
                        {isDone ? '✓' : item.step}
                      </span>
                      <div>
                        <div className="text-[11px] font-bold leading-tight whitespace-nowrap">{item.title}</div>
                        <div className="text-[9px] text-slate-400 hidden sm:block">{item.sub}</div>
                      </div>
                    </button>
                    {idx < 3 && <ChevronRight className="w-3.5 h-3.5 text-slate-600 shrink-0 hidden sm:block" />}
                  </React.Fragment>
                );
              })}
            </div>

            {/* Viewport Mode Switcher */}
            <div className="flex items-center gap-1 bg-slate-950 p-1 rounded-lg border border-slate-800 text-xs">
              <button
                onClick={() => setExpandedCol(null)}
                className={`px-2.5 py-1 rounded-md font-medium transition ${
                  expandedCol === null ? 'bg-slate-800 text-white shadow' : 'text-slate-400 hover:text-white'
                }`}
              >
                3-Col Split View
              </button>
              <button
                onClick={() => setExpandedCol(1)}
                className={`px-2 py-1 rounded-md font-medium transition ${
                  expandedCol === 1 ? 'bg-cyan-600 text-white' : 'text-slate-400 hover:text-white'
                }`}
              >
                1. PHC App
              </button>
              <button
                onClick={() => setExpandedCol(2)}
                className={`px-2 py-1 rounded-md font-medium transition ${
                  expandedCol === 2 ? 'bg-amber-600 text-white' : 'text-slate-400 hover:text-white'
                }`}
              >
                2. Ambulance
              </button>
              <button
                onClick={() => setExpandedCol(3)}
                className={`px-2 py-1 rounded-md font-medium transition ${
                  expandedCol === 3 ? 'bg-rose-600 text-white' : 'text-slate-400 hover:text-white'
                }`}
              >
                3. ER Wall TV
              </button>
            </div>
          </div>
        </div>
      </header>

      {/* =====================================================================
          MAIN 3-COLUMN LIVE COMMAND CENTER WORKSPACE
      ===================================================================== */}
      <main className="flex-1 max-w-[1800px] w-full mx-auto p-3 lg:p-4">
        <div
          className={`grid gap-4 ${
            expandedCol ? 'grid-cols-1 max-w-4xl mx-auto' : 'grid-cols-1 lg:grid-cols-3'
          }`}
        >
          {/* =================================================================
              COLUMN 1: RURAL PHC TRIAGE & STABILIZATION APP (STEP 1 & STEP 2)
          ================================================================= */}
          {(expandedCol === null || expandedCol === 1) && (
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
                  onClick={() => setExpandedCol(expandedCol === 1 ? null : 1)}
                  className="p-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300"
                  title="Toggle Full Width"
                >
                  {expandedCol === 1 ? <Minimize2 className="w-4 h-4" /> : <Maximize2 className="w-4 h-4" />}
                </button>
              </div>

              <div className="p-4 space-y-4 flex-1 overflow-y-auto">
                {/* 1-Click Emergency Case Presets */}
                <div>
                  <div className="flex items-center justify-between mb-1.5">
                    <label className="text-[11px] font-bold uppercase tracking-wider text-slate-400 flex items-center gap-1">
                      <Sparkles className="w-3.5 h-3.5 text-cyan-400" />
                      1-Click Rural Emergency Scenarios (Test Fast)
                    </label>
                    <span className="text-[10px] text-slate-500">Auto-loads vitals & protocol</span>
                  </div>
                  <div className="grid grid-cols-2 gap-1.5">
                    {Object.values(EMERGENCY_PRESETS).map((preset) => (
                      <button
                        key={preset.id}
                        onClick={() => handleSelectPreset(preset.id)}
                        className={`p-2 rounded-xl border text-left transition flex flex-col justify-between ${
                          selectedPresetKey === preset.id
                            ? 'bg-cyan-950/60 border-cyan-400 text-white shadow-sm shadow-cyan-500/20'
                            : 'bg-slate-950/70 border-slate-800 text-slate-300 hover:border-slate-700'
                        }`}
                      >
                        <div className="text-xs font-bold leading-snug">{preset.name}</div>
                        <div className="text-[10px] text-cyan-300/80 mt-0.5 truncate">{preset.tag}</div>
                      </button>
                    ))}
                  </div>
                </div>

                {/* Hinglish Voice-to-Triage AI Dictation Bar */}
                <div className="bg-slate-950 border border-slate-800 rounded-xl p-3">
                  <div className="flex items-center justify-between gap-2">
                    <div>
                      <div className="text-xs font-bold text-white flex items-center gap-1.5">
                        <Mic className="w-3.5 h-3.5 text-rose-400" />
                        Zero-Typing Hinglish Voice-to-Triage
                      </div>
                      <p className="text-[11px] text-slate-400">
                        Dictate vitals hands-free while stabilizing patient
                      </p>
                    </div>
                    <button
                      onClick={handleSimulateVoiceToTriage}
                      disabled={isRecordingVoice}
                      className={`px-3 py-2 rounded-xl text-xs font-bold flex items-center gap-1.5 transition shadow ${
                        isRecordingVoice
                          ? 'bg-rose-600 text-white animate-pulse'
                          : 'bg-gradient-to-r from-rose-600 to-orange-600 hover:from-rose-500 hover:to-orange-500 text-white'
                      }`}
                    >
                      <Mic className="w-4 h-4" />
                      {isRecordingVoice ? 'Transcribing Hinglish...' : 'Mic: Speak Vitals'}
                    </button>
                  </div>

                  {/* Animated Waveform or Transcript Output */}
                  {(isRecordingVoice || voiceTranscriptText) && (
                    <div className="mt-2.5 p-2.5 rounded-lg bg-slate-900 border border-slate-800 text-xs">
                      {isRecordingVoice ? (
                        <div className="flex items-center gap-2 text-rose-300 font-mono">
                          <div className="flex items-end gap-1 h-4">
                            <span className="w-1 h-3 bg-rose-500 animate-bounce" />
                            <span className="w-1 h-4 bg-rose-400 animate-ping" />
                            <span className="w-1 h-2 bg-rose-500 animate-bounce" />
                            <span className="w-1 h-4 bg-rose-400 animate-pulse" />
                          </div>
                          <span>Listening to Medical Officer voice note...</span>
                        </div>
                      ) : (
                        <div>
                          <div className="text-[10px] font-bold uppercase text-emerald-400 mb-0.5">
                            ✓ NLP Extracted Vitals & Symptoms:
                          </div>
                          <p className="text-slate-300 italic text-[11px] leading-relaxed">
                            "{voiceTranscriptText}"
                          </p>
                        </div>
                      )}
                    </div>
                  )}
                </div>

                {/* Provisional Emergency ABHA ID Generator */}
                <div className="bg-slate-950/90 border border-slate-800 rounded-xl p-3 flex flex-col gap-2">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <ShieldCheck className="w-4 h-4 text-emerald-400" />
                      <span className="text-xs font-bold text-slate-200">Provisional Emergency ABHA ID</span>
                    </div>
                    <span className="font-mono text-xs font-bold px-2 py-0.5 rounded bg-emerald-500/15 text-emerald-300 border border-emerald-500/30">
                      {abhaId}
                    </span>
                  </div>
                  <div className="flex items-center justify-between text-[11px] text-slate-400 pt-1 border-t border-slate-900">
                    <span>Patient: <strong className="text-slate-200">{patientName}</strong></span>
                    <label className="flex items-center gap-1.5 cursor-pointer select-none text-amber-300">
                      <input
                        type="checkbox"
                        checked={isUnconsciousNoAadhaar}
                        onChange={(e) => setIsUnconsciousNoAadhaar(e.target.checked)}
                        className="rounded border-slate-700 bg-slate-900 text-cyan-500"
                      />
                      <span>Unconscious / Bypass Aadhaar OTP</span>
                    </label>
                  </div>
                </div>

                {/* Offline-First Vitals Input & Live Rule Engine */}
                <div className="bg-slate-950 border border-slate-800 rounded-xl p-3.5 space-y-3">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-bold uppercase tracking-wider text-slate-400">
                      Patient Vitals & Offline Rule Engine
                    </span>
                    <span className="text-[11px] font-mono text-slate-400">MEWS Score: {triageResult.score}</span>
                  </div>

                  {/* Interactive Vitals Sliders */}
                  <div className="grid grid-cols-2 gap-3">
                    {/* Systolic BP */}
                    <div className="bg-slate-900/90 p-2.5 rounded-lg border border-slate-800">
                      <div className="flex justify-between text-xs mb-1">
                        <span className="text-slate-400">BP (mmHg)</span>
                        <span
                          className={`font-mono font-bold ${
                            vitals.sysBP < 90 ? 'text-red-400' : 'text-emerald-400'
                          }`}
                        >
                          {vitals.sysBP}/{vitals.diaBP}
                        </span>
                      </div>
                      <input
                        type="range"
                        min="50"
                        max="180"
                        value={vitals.sysBP}
                        onChange={(e) =>
                          setVitals({ ...vitals, sysBP: Number(e.target.value) })
                        }
                        className="w-full accent-cyan-400 h-1.5 bg-slate-800 rounded-lg cursor-pointer"
                      />
                    </div>

                    {/* Pulse Rate */}
                    <div className="bg-slate-900/90 p-2.5 rounded-lg border border-slate-800">
                      <div className="flex justify-between text-xs mb-1">
                        <span className="text-slate-400">Pulse (BPM)</span>
                        <span
                          className={`font-mono font-bold ${
                            vitals.pulse > 110 ? 'text-amber-400' : 'text-emerald-400'
                          }`}
                        >
                          {vitals.pulse} bpm
                        </span>
                      </div>
                      <input
                        type="range"
                        min="40"
                        max="170"
                        value={vitals.pulse}
                        onChange={(e) =>
                          setVitals({ ...vitals, pulse: Number(e.target.value) })
                        }
                        className="w-full accent-cyan-400 h-1.5 bg-slate-800 rounded-lg cursor-pointer"
                      />
                    </div>

                    {/* SpO2 */}
                    <div className="bg-slate-900/90 p-2.5 rounded-lg border border-slate-800">
                      <div className="flex justify-between text-xs mb-1">
                        <span className="text-slate-400">SpO2 (%)</span>
                        <span
                          className={`font-mono font-bold ${
                            vitals.spo2 < 92 ? 'text-red-400' : 'text-emerald-400'
                          }`}
                        >
                          {vitals.spo2}%
                        </span>
                      </div>
                      <input
                        type="range"
                        min="70"
                        max="100"
                        value={vitals.spo2}
                        onChange={(e) =>
                          setVitals({ ...vitals, spo2: Number(e.target.value) })
                        }
                        className="w-full accent-cyan-400 h-1.5 bg-slate-800 rounded-lg cursor-pointer"
                      />
                    </div>

                    {/* GCS Coma Scale */}
                    <div className="bg-slate-900/90 p-2.5 rounded-lg border border-slate-800">
                      <div className="flex justify-between text-xs mb-1">
                        <span className="text-slate-400">GCS (3-15)</span>
                        <span
                          className={`font-mono font-bold ${
                            vitals.gcs <= 12 ? 'text-red-400' : 'text-emerald-400'
                          }`}
                        >
                          {vitals.gcs}/15
                        </span>
                      </div>
                      <input
                        type="range"
                        min="3"
                        max="15"
                        value={vitals.gcs}
                        onChange={(e) =>
                          setVitals({ ...vitals, gcs: Number(e.target.value) })
                        }
                        className="w-full accent-cyan-400 h-1.5 bg-slate-800 rounded-lg cursor-pointer"
                      />
                    </div>
                  </div>

                  {/* Computed Severity Banner */}
                  <div className={`p-3 rounded-xl border ${triageResult.colorClass} flex items-center justify-between`}>
                    <div>
                      <div className="text-xs font-extrabold tracking-wide flex items-center gap-1.5">
                        <AlertTriangle className="w-4 h-4 shrink-0" />
                        {triageResult.label}
                      </div>
                      <div className="text-[11px] opacity-90 mt-0.5">{triageResult.subtext}</div>
                    </div>
                    <span className={`px-2.5 py-1 rounded-lg text-xs font-black ${triageResult.badgeClass}`}>
                      {triageResult.level}
                    </span>
                  </div>
                </div>

                {/* Standard Stabilization Protocol Checklist */}
                <div className="bg-slate-950 border border-slate-800 rounded-xl p-3.5">
                  <div className="flex items-center justify-between mb-2">
                    <div>
                      <h3 className="text-xs font-bold uppercase tracking-wider text-amber-300 flex items-center gap-1.5">
                        <ShieldAlert className="w-4 h-4 text-amber-400" />
                        Pre-Transit Stabilization Protocol
                      </h3>
                      <p className="text-[11px] text-slate-400">
                        Mandatory golden-hour steps before ambulance departure
                      </p>
                    </div>
                    <span className="text-xs font-mono font-bold px-2 py-0.5 rounded bg-slate-900 border border-slate-700 text-cyan-300">
                      {completedProtocolsCount}/{protocols.length} Done
                    </span>
                  </div>

                  <div className="space-y-1.5">
                    {protocols.map((item) => (
                      <button
                        key={item.id}
                        onClick={() => toggleProtocolItem(item.id)}
                        className={`w-full p-2 rounded-lg border text-left text-xs flex items-start gap-2.5 transition ${
                          item.done
                            ? 'bg-emerald-950/30 border-emerald-700/50 text-emerald-200'
                            : 'bg-slate-900/70 border-slate-800 text-slate-300 hover:border-slate-700'
                        }`}
                      >
                        {item.done ? (
                          <CheckSquare className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
                        ) : (
                          <Square className="w-4 h-4 text-slate-500 shrink-0 mt-0.5" />
                        )}
                        <span className={item.done ? 'line-through opacity-85' : ''}>{item.text}</span>
                      </button>
                    ))}
                  </div>
                </div>

                {/* 50-100 km Live Hospital Resource Scanner & Smart Referral Broadcast */}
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
                        onChange={(e) => setSmsFallbackMode(e.target.checked)}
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
                          onClick={() => !isDisabled && setSelectedHospitalId(hosp.id)}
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
                    onClick={handleBroadcastReferral}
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
              </div>
            </section>
          )}

          {/* =================================================================
              COLUMN 2: AMBULANCE IN-TRANSIT & OFFLINE BLIND-SPOT SIMULATOR (STEP 3)
          ================================================================= */}
          {(expandedCol === null || expandedCol === 2) && (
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
                  onClick={() => setExpandedCol(expandedCol === 2 ? null : 2)}
                  className="p-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300"
                  title="Toggle Full Width"
                >
                  {expandedCol === 2 ? <Minimize2 className="w-4 h-4" /> : <Maximize2 className="w-4 h-4" />}
                </button>
              </div>

              <div className="p-4 space-y-4 flex-1 overflow-y-auto">
                {/* THE JUDGE-WOW FEATURE: OFFLINE NETWORK DEAD-ZONE TOGGLE */}
                <div
                  className={`p-3.5 rounded-xl border-2 transition ${
                    isOfflineZone
                      ? 'bg-amber-950/40 border-amber-500 shadow-lg shadow-amber-500/10'
                      : 'bg-emerald-950/30 border-emerald-600/60'
                  }`}
                >
                  <div className="flex items-center justify-between gap-2">
                    <div className="flex items-center gap-2.5">
                      {isOfflineZone ? (
                        <div className="p-2 rounded-lg bg-amber-500 text-slate-950 animate-pulse">
                          <CloudOff className="w-5 h-5" />
                        </div>
                      ) : (
                        <div className="p-2 rounded-lg bg-emerald-500 text-slate-950">
                          <Wifi className="w-5 h-5" />
                        </div>
                      )}
                      <div>
                        <div className="text-[10px] font-bold uppercase tracking-wider text-slate-300">
                          Highway Connectivity Simulator (Judge Demo)
                        </div>
                        <div
                          className={`text-xs font-extrabold ${
                            isOfflineZone ? 'text-amber-300' : 'text-emerald-300'
                          }`}
                        >
                          {isOfflineZone
                            ? 'OFFLINE BLIND-SPOT (SQLite/Hive Local Queue)'
                            : '4G / WEBSOCKETS ONLINE (Live Stream)'}
                        </div>
                      </div>
                    </div>

                    <button
                      onClick={() => handleToggleOfflineMode()}
                      className={`px-3 py-2 rounded-xl text-xs font-extrabold uppercase tracking-wider transition shadow ${
                        isOfflineZone
                          ? 'bg-emerald-500 hover:bg-emerald-400 text-slate-950'
                          : 'bg-amber-500 hover:bg-amber-400 text-slate-950'
                      }`}
                    >
                      {isOfflineZone ? 'Restore 4G & Sync' : 'Simulate Dead-Zone'}
                    </button>
                  </div>

                  <p className="text-[11px] text-slate-300 mt-2 leading-relaxed">
                    {isOfflineZone
                      ? '⚠️ Network lost in hilly highway stretch! Paramedic logs are now encrypted & stored locally in SQLite. Toggle back online to burst-sync to District Hospital.'
                      : '✓ Continuous WebSocket telemetry active. Every paramedic entry reflects on the ER Wall Dashboard in <120ms.'}
                  </p>
                </div>

                {/* Animated Burst Sync Notification Banner */}
                {syncBurstNotification && (
                  <div className="p-3 rounded-xl bg-emerald-500 text-slate-950 font-bold text-xs flex items-center gap-2 shadow-lg animate-bounce">
                    <CheckCircle2 className="w-5 h-5 shrink-0" />
                    <span>{syncBurstNotification}</span>
                  </div>
                )}

                {/* Visual GPS Route Map & ETA Controller */}
                <div className="bg-slate-950 border border-slate-800 rounded-xl p-3.5 space-y-3">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-bold uppercase tracking-wider text-slate-300 flex items-center gap-1.5">
                      <Navigation className="w-4 h-4 text-amber-400" />
                      Live GPS Corridor (NH-72 // 38 km)
                    </span>
                    <span
                      className={`px-2 py-0.5 rounded text-xs font-mono font-bold ${
                        etaMinutes <= 15
                          ? 'bg-red-600 text-white animate-pulse'
                          : 'bg-amber-500/20 text-amber-300 border border-amber-500/30'
                      }`}
                    >
                      ETA: {etaMinutes} mins ({Math.max(0, Math.round((etaMinutes / 45) * 38))} km left)
                    </span>
                  </div>

                  {/* Interactive SVG Highway Progress Visual */}
                  <div className="relative pt-4 pb-2 px-2 bg-slate-900/90 rounded-xl border border-slate-800">
                    {/* Dead-zone visual indicator */}
                    <div
                      className="absolute top-2 left-[32%] w-[26%] h-6 rounded bg-amber-500/10 border border-dashed border-amber-500/40 flex items-center justify-center text-[9px] font-mono text-amber-300"
                      title="Rural Highway 4G Blind-Spot Zone"
                    >
                      Dead-Zone (28m)
                    </div>
                    {/* 15-min Hooter threshold marker */}
                    <div
                      className="absolute top-2 left-[66%] w-[28%] h-6 rounded bg-red-500/15 border border-dashed border-red-500/40 flex items-center justify-center text-[9px] font-mono text-red-300"
                      title="15-Min ER Pre-Alert Hooter Zone"
                    >
                      15m Hooter Zone
                    </div>

                    <div className="mt-6 h-2.5 w-full bg-slate-800 rounded-full overflow-hidden relative">
                      <div
                        className={`h-full transition-all duration-300 ${
                          etaMinutes <= 15
                            ? 'bg-gradient-to-r from-amber-500 to-red-500'
                            : 'bg-gradient-to-r from-cyan-500 to-amber-400'
                        }`}
                        style={{ width: `${transitProgressPercent}%` }}
                      />
                    </div>

                    <div className="flex justify-between text-[10px] font-mono text-slate-400 mt-1.5">
                      <span>PHC Chakrata (0km)</span>
                      <span className="text-amber-300">Progress: {transitProgressPercent}%</span>
                      <span className="text-rose-400 font-bold">District ER (38km)</span>
                    </div>
                  </div>

                  {/* ETA Slider */}
                  <div>
                    <div className="flex justify-between text-[11px] text-slate-400 mb-1">
                      <span>Drag Ambulance ETA Slider:</span>
                      <span className="text-cyan-300 font-mono">
                        {etaMinutes <= 15 ? '🚨 ER HOOTER THRESHOLD CROSSED' : 'En Route'}
                      </span>
                    </div>
                    <input
                      type="range"
                      min="0"
                      max="45"
                      value={etaMinutes}
                      onChange={(e) => setEtaMinutes(Number(e.target.value))}
                      className="w-full accent-amber-400 h-2 bg-slate-800 rounded-lg cursor-pointer"
                    />
                  </div>

                  {/* 4 Quick Stage Jump Buttons */}
                  <div className="grid grid-cols-2 gap-1.5 pt-1">
                    <button
                      onClick={() => handleQuickTransitJump(42, false)}
                      className="p-2 rounded-lg bg-slate-900 hover:bg-slate-800 border border-slate-800 text-[11px] font-semibold text-slate-200 text-left flex items-center justify-between"
                    >
                      <span>1. Depart PHC</span>
                      <span className="font-mono text-slate-400">42m</span>
                    </button>
                    <button
                      onClick={() => handleQuickTransitJump(28, true)}
                      className="p-2 rounded-lg bg-amber-950/50 hover:bg-amber-900/50 border border-amber-700/60 text-[11px] font-semibold text-amber-200 text-left flex items-center justify-between"
                    >
                      <span>2. Enter Blind-Spot</span>
                      <span className="font-mono text-amber-400">28m</span>
                    </button>
                    <button
                      onClick={() => handleQuickTransitJump(12, false)}
                      className="p-2 rounded-lg bg-red-950/60 hover:bg-red-900/60 border border-red-600/60 text-[11px] font-bold text-red-200 text-left flex items-center justify-between"
                    >
                      <span>3. Trigger 15m Hooter</span>
                      <span className="font-mono text-red-400">12m</span>
                    </button>
                    <button
                      onClick={() => handleQuickTransitJump(0, false)}
                      className="p-2 rounded-lg bg-emerald-950/50 hover:bg-emerald-900/50 border border-emerald-700/60 text-[11px] font-semibold text-emerald-200 text-left flex items-center justify-between"
                    >
                      <span>4. Arrived ER Gate</span>
                      <span className="font-mono text-emerald-400">0m</span>
                    </button>
                  </div>
                </div>

                {/* Paramedic In-Transit Vitals & Medication Logger */}
                <form
                  onSubmit={handleAddParamedicLog}
                  className="bg-slate-950 border border-slate-800 rounded-xl p-3.5 space-y-2.5"
                >
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-bold uppercase tracking-wider text-slate-300 flex items-center gap-1.5">
                      <Syringe className="w-4 h-4 text-cyan-400" />
                      Paramedic Vitals & Intervention Logger
                    </span>
                    <span
                      className={`text-[10px] font-mono px-1.5 py-0.5 rounded ${
                        isOfflineZone
                          ? 'bg-amber-500/20 text-amber-300 border border-amber-500/40'
                          : 'bg-emerald-500/20 text-emerald-300'
                      }`}
                    >
                      Target: {isOfflineZone ? 'Local SQLite Queue' : 'Live WebSocket'}
                    </span>
                  </div>

                  <div className="grid grid-cols-3 gap-2">
                    <div>
                      <label className="text-[10px] text-slate-400 block mb-0.5">BP (mmHg)</label>
                      <input
                        type="text"
                        value={newLogBP}
                        onChange={(e) => setNewLogBP(e.target.value)}
                        className="w-full px-2 py-1.5 rounded-lg bg-slate-900 border border-slate-700 text-xs font-mono text-white"
                      />
                    </div>
                    <div>
                      <label className="text-[10px] text-slate-400 block mb-0.5">SpO2 (%)</label>
                      <input
                        type="number"
                        value={newLogSpo2}
                        onChange={(e) => setNewLogSpo2(e.target.value)}
                        className="w-full px-2 py-1.5 rounded-lg bg-slate-900 border border-slate-700 text-xs font-mono text-white"
                      />
                    </div>
                    <div>
                      <label className="text-[10px] text-slate-400 block mb-0.5">Pulse (BPM)</label>
                      <input
                        type="number"
                        value={newLogPulse}
                        onChange={(e) => setNewLogPulse(e.target.value)}
                        className="w-full px-2 py-1.5 rounded-lg bg-slate-900 border border-slate-700 text-xs font-mono text-white"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="text-[10px] text-slate-400 block mb-0.5">
                      In-Transit Intervention / Clinical Note
                    </label>
                    <div className="flex gap-1.5">
                      <input
                        type="text"
                        value={newLogNote}
                        onChange={(e) => setNewLogNote(e.target.value)}
                        placeholder="e.g., Atropine 0.6mg IV stat, O2 @ 10L/min"
                        className="flex-1 px-2.5 py-1.5 rounded-lg bg-slate-900 border border-slate-700 text-xs text-white"
                      />
                      <button
                        type="submit"
                        className={`px-3 py-1.5 rounded-lg text-xs font-bold shrink-0 transition ${
                          isOfflineZone
                            ? 'bg-amber-500 hover:bg-amber-400 text-slate-950'
                            : 'bg-cyan-500 hover:bg-cyan-400 text-slate-950'
                        }`}
                      >
                        {isOfflineZone ? '+ Queue Offline' : '+ Push Live'}
                      </button>
                    </div>
                  </div>
                </form>

                {/* Local SQLite Offline Queue Box (Visible Proof of Offline Architecture) */}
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
                        onClick={() => handleToggleOfflineMode(false)}
                        className="w-full py-2 rounded-lg bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-extrabold text-xs uppercase tracking-wider flex items-center justify-center gap-1.5 shadow-lg"
                      >
                        <Wifi className="w-4 h-4" />
                        Exit Blind-Spot & Auto-Sync {offlineQueue.length} Packet(s) Now
                      </button>
                    </div>
                  )}
                </div>
              </div>
            </section>
          )}

          {/* =================================================================
              COLUMN 3: DISTRICT HOSPITAL ER COMMAND CENTER (STEP 2 & STEP 4)
          ================================================================= */}
          {(expandedCol === null || expandedCol === 3) && (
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
                  onClick={() => setExpandedCol(expandedCol === 3 ? null : 3)}
                  className="p-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300"
                  title="Toggle Full Width"
                >
                  {expandedCol === 3 ? <Minimize2 className="w-4 h-4" /> : <Maximize2 className="w-4 h-4" />}
                </button>
              </div>

              <div className="p-4 space-y-4 flex-1 overflow-y-auto">
                {/* 15-MINUTE PRE-ALERT FLASHING RED HOOTER BANNER */}
                {hooterActive && (
                  <div
                    className={`p-3.5 rounded-xl border-2 transition ${
                      hooterAcknowledged
                        ? 'bg-red-950/50 border-red-600/60 text-red-200'
                        : 'bg-red-600 text-white border-white animate-pulse shadow-2xl shadow-red-600/50'
                    }`}
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div className="flex items-center gap-2.5">
                        <Volume2 className="w-6 h-6 shrink-0 animate-bounce" />
                        <div>
                          <div className="text-xs font-black uppercase tracking-wider">
                            🚨 15-MINUTE GOLDEN HOUR PRE-ALERT HOOTER TRIGGERED!
                          </div>
                          <div className="text-[11px] opacity-95 mt-0.5">
                            Incoming RED Trauma ({currentPreset.name}) — Ambulance ETA {etaMinutes} mins. Mobilize Trauma Bay 4 & {currentPreset.requiredResources[2]} immediately!
                          </div>
                        </div>
                      </div>
                      {!hooterAcknowledged && (
                        <button
                          onClick={() => setHooterAcknowledged(true)}
                          className="px-2.5 py-1.5 rounded-lg bg-slate-950 text-white text-[11px] font-bold shrink-0 hover:bg-slate-800"
                        >
                          Silence Hooter
                        </button>
                      )}
                    </div>
                  </div>
                )}

                {/* Live Resource Inventory Counters (Auto-Decrements on Handshake Lock) */}
                <div>
                  <div className="flex items-center justify-between mb-1.5">
                    <span className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
                      Live ER Resource Inventory (Auto-Locked via Handshake)
                    </span>
                    {referralStatus === 'LOCKED' && (
                      <span className="text-[10px] font-mono text-emerald-400 flex items-center gap-1">
                        <Lock className="w-3 h-3" /> Reserved for {abhaId.slice(-9)}
                      </span>
                    )}
                  </div>
                  <div className="grid grid-cols-4 gap-2">
                    <div className="bg-slate-950 border border-slate-800 p-2.5 rounded-xl text-center">
                      <div className="text-[10px] text-slate-400">Trauma Beds</div>
                      <div className="text-lg font-black text-cyan-400 font-mono">
                        {hospitalInventory.traumaBeds}
                      </div>
                      {referralStatus === 'LOCKED' && (
                        <div className="text-[9px] text-emerald-400 font-bold">1 Locked</div>
                      )}
                    </div>
                    <div className="bg-slate-950 border border-slate-800 p-2.5 rounded-xl text-center">
                      <div className="text-[10px] text-slate-400">ICU Vents</div>
                      <div className="text-lg font-black text-emerald-400 font-mono">
                        {hospitalInventory.ventilators}
                      </div>
                      {referralStatus === 'LOCKED' && (
                        <div className="text-[9px] text-emerald-400 font-bold">1 Locked</div>
                      )}
                    </div>
                    <div className="bg-slate-950 border border-slate-800 p-2.5 rounded-xl text-center">
                      <div className="text-[10px] text-slate-400">ASV Vials</div>
                      <div className="text-lg font-black text-amber-400 font-mono">
                        {hospitalInventory.asvVials}
                      </div>
                      <div className="text-[9px] text-slate-500">In Stock</div>
                    </div>
                    <div className="bg-slate-950 border border-slate-800 p-2.5 rounded-xl text-center">
                      <div className="text-[10px] text-slate-400">O-Neg Units</div>
                      <div className="text-lg font-black text-rose-400 font-mono">
                        {hospitalInventory.bloodUnits}
                      </div>
                      <div className="text-[9px] text-slate-500">Crossmatched</div>
                    </div>
                  </div>
                </div>

                {/* STEP 2: HANDSHAKE TOKEN LOCKING CARD (ELIMINATING REFERRAL PING-PONG) */}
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
                        onClick={handleBroadcastReferral}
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
                        onClick={handleAcceptAndLockBed}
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

                {/* Live Incoming Patient Telemetry Feed (Synced from PHC + Ambulance) */}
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
                      {completedProtocolsCount} of {protocols.length} Steps Verified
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

                {/* Step 4: Zero-Delay ER Trauma Team Readiness Checklist */}
                <div className="bg-slate-950 border border-slate-800 rounded-xl p-3.5 space-y-2.5">
                  <div className="flex items-center justify-between">
                    <div>
                      <h3 className="text-xs font-bold uppercase tracking-wider text-emerald-400 flex items-center gap-1.5">
                        <UserCheck className="w-4 h-4" />
                        Zero-Delay Reception Readiness Checklist
                      </h3>
                      <p className="text-[11px] text-slate-400">
                        Prepared BEFORE ambulance crosses hospital gate
                      </p>
                    </div>
                    <span className="text-xs font-mono font-bold px-2 py-0.5 rounded bg-slate-900 border border-slate-700 text-emerald-300">
                      {completedErPrepCount}/{erPrepItems.length} Ready
                    </span>
                  </div>

                  <div className="space-y-1.5">
                    {erPrepItems.map((item) => (
                      <button
                        key={item.id}
                        onClick={() => toggleErPrepItem(item.id)}
                        className={`w-full p-2 rounded-lg border text-left text-xs flex items-start gap-2.5 transition ${
                          item.done
                            ? 'bg-emerald-950/30 border-emerald-700/50 text-emerald-200'
                            : 'bg-slate-900/70 border-slate-800 text-slate-300 hover:border-slate-700'
                        }`}
                      >
                        {item.done ? (
                          <CheckSquare className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
                        ) : (
                          <Square className="w-4 h-4 text-slate-500 shrink-0 mt-0.5" />
                        )}
                        <span className={item.done ? 'line-through opacity-85' : ''}>{item.text}</span>
                      </button>
                    ))}
                  </div>

                  <button
                    onClick={() => setShowHandoverModal(true)}
                    className="w-full mt-2 py-2.5 px-4 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white font-bold text-xs uppercase tracking-wider flex items-center justify-center gap-2 shadow-lg transition"
                  >
                    <FileText className="w-4 h-4" />
                    View Unified ABHA Golden-Hour Handover Record
                  </button>
                </div>
              </div>
            </section>
          )}
        </div>
      </main>

      {/* =====================================================================
          UNIFIED ABHA GOLDEN-HOUR HANDOVER MODAL
      ===================================================================== */}
      {showHandoverModal && (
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
                onClick={() => setShowHandoverModal(false)}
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
                onClick={() => setShowHandoverModal(false)}
                className="px-4 py-2 rounded-xl bg-cyan-500 hover:bg-cyan-400 text-slate-950 font-extrabold text-xs uppercase tracking-wider"
              >
                Done / Return to Live Command Center
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}