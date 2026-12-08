export interface StepDefinition {
  step: number;
  title: string;
  sub: string;
  targetEta?: number;
}

export const WORKFLOW_STEPS: StepDefinition[] = [
  {
    step: 1,
    title: 'Step 1: Rural PHC Triage',
    sub: 'Voice NLP + Severity',
    targetEta: 42,
  },
  {
    step: 2,
    title: 'Step 2: Smart Bed Lock',
    sub: 'Bi-Directional Handshake',
  },
  {
    step: 3,
    title: 'Step 3: Ambulance Offline Sync',
    sub: 'Blind-Spot SQLite Cache',
    targetEta: 28,
  },
  {
    step: 4,
    title: 'Step 4: 15-Min ER Pre-Alert',
    sub: 'Hooter + Zero-Delay Bay',
    targetEta: 12,
  },
];

