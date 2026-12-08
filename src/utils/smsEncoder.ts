import { Vitals } from '../types';

/**
 * Encodes triage vitals and emergency details into a compressed 160-char SMS payload
 * for 2G GSM / USSD fallback transmission in complete cellular blind spots.
 */
export function generateSmsPayload(
  triageLevel: string,
  abhaId: string,
  presetKey: string,
  vitals: Vitals,
  hospitalCode = 'DH_DDN'
): string {
  const shortAbha = abhaId.slice(-8);
  const shortCase = presetKey.toUpperCase().slice(0, 5);
  return `SJV#${triageLevel}#${shortAbha}#${shortCase}#BP${vitals.sysBP}/${vitals.diaBP}#HR${vitals.pulse}#SP${vitals.spo2}#GCS${vitals.gcs}#HOSP:${hospitalCode}`;
}

