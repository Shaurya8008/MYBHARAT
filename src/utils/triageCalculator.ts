import { Vitals, TriageResult } from '../types';

/**
 * Computes triage severity using Modified Early Warning Score (MEWS) + Glasgow Coma Scale (GCS).
 */
export function calculateTriageSeverity(vitals: Vitals): TriageResult {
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

