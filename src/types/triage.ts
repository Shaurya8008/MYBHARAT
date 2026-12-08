export interface Vitals {
  sysBP: number;
  diaBP: number;
  pulse: number;
  spo2: number;
  gcs: number;
  respRate: number;
}

export type TriageSeverityLevel = 'RED' | 'YELLOW' | 'GREEN';

export interface TriageResult {
  level: TriageSeverityLevel;
  score: number;
  label: string;
  subtext: string;
  colorClass: string;
  badgeClass: string;
}

