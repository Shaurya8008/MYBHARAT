import { Vitals } from './triage';

export type PacketSource = 'ONLINE' | 'OFFLINE_SQLITE' | 'BURST_SYNCED';

export interface TransitLog {
  id: string;
  time: string;
  etaAtLog: number;
  sysBP: number;
  diaBP: number;
  pulse: number;
  spo2: number;
  note: string;
  hash: string;
  source: PacketSource;
}

export interface ProtocolItem {
  id: string;
  text: string;
  done: boolean;
}

export interface ErPrepItem {
  id: string;
  text: string;
  done: boolean;
}

export interface EmergencyPreset {
  id: string;
  name: string;
  tag: string;
  patientName: string;
  voiceTranscript: string;
  vitals: Vitals;
  complaint: string;
  requiredResources: string[];
  protocols: ProtocolItem[];
  erPrepItems: ErPrepItem[];
  defaultTransitLogs: TransitLog[];
}

