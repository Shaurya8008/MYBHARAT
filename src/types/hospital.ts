export type HospitalStatus = 'OPTIMAL_MATCH' | 'NO_VENTILATOR' | 'BACKUP_READY';

export interface Hospital {
  id: string;
  name: string;
  distanceKm: number;
  etaMins: number;
  status: HospitalStatus;
  beds: number;
  ventilators: number;
  asvVials: number;
  bloodUnits: number;
  badge: string;
}

export interface HospitalInventory {
  traumaBeds: number;
  ventilators: number;
  asvVials: number;
  bloodUnits: number;
}

export type ReferralStatus = 'IDLE' | 'BROADCASTING' | 'LOCKED';

