export type Role = 'phc' | 'hospital' | 'ambulance' | 'wall' | 'admin';
export type User = { id: string; name: string; role: Role; facilityId: string | null; facilityName: string | null; enabled?: boolean };
export type TransferStatus = 'requested' | 'accepted' | 'en_route' | 'arrived' | 'handed_over' | 'declined' | 'expired' | 'cancelled';
export type UnitStatus = 'available' | 'reserved' | 'occupied' | 'cleaning' | 'out_of_service';
export type Priority = 'urgent' | 'time_sensitive' | 'routine';
export type Facility = {
  id: string; name: string; kind: 'hospital' | 'phc' | 'ambulance'; location: string;
  available_beds?: number; available_vents?: number; stale_units?: number; last_confirmed?: string;
};
export type Unit = {
  id: string; code: string; ward: string; kind: 'bed' | 'ventilator'; status: UnitStatus;
  changed_at: string; confirmed_at: string; actor: string;
};
export type Vitals = { systolic?: number; diastolic?: number; pulse?: number; spo2?: number };

export function formVitals(form: FormData): Vitals {
  return Object.fromEntries(['systolic', 'diastolic', 'pulse', 'spo2'].flatMap((key) => {
    const value = form.get(key);
    return typeof value === 'string' && value !== '' ? [[key, Number(value)]] : [];
  }));
}

export function displayVitals(vitals?: Vitals) {
  if (!vitals) return '';
  return [
    (vitals.systolic !== undefined || vitals.diastolic !== undefined) && 'BP ' + (vitals.systolic ?? '—') + '/' + (vitals.diastolic ?? '—') + ' mmHg',
    vitals.pulse !== undefined && 'Pulse ' + vitals.pulse + ' bpm',
    vitals.spo2 !== undefined && 'SpO₂ ' + vitals.spo2 + '%',
  ].filter(Boolean).join(' · ');
}

export type Transfer = {
  id: string; patient_label: string; summary: string; initial_vitals: Vitals; priority: Priority; needs_ventilator: boolean;
  status: TransferStatus; hospital_id: string; phc_name: string; hospital_name: string; ambulance_name: string;
  bed_code: string | null; ventilator_code: string | null; created_at: string; updated_at: string;
  request_expires_at: string | null; hold_expires_at: string | null; picked_up_at: string | null; eta_at: string | null; prealert_ack_at: string | null;
};
export type EventRecord = {
  id: string | number; transfer_id?: string; unit_id?: string; kind: string; detail?: string; vitals?: Vitals;
  occurred_at: string; recorded_at: string; actor: string | null; facility?: string;
};
export type Arrival = Pick<Transfer, 'id' | 'status' | 'eta_at' | 'priority' | 'bed_code'>;
export type Workspace = {
  transfers?: Transfer[]; units?: Unit[]; events?: EventRecord[]; unitEvents?: EventRecord[];
  facilities?: Facility[]; arrivals?: Arrival[]; staff?: User[];
};
export type PendingObservation = {
  clientId: string; transferId: string; occurredAt: string; detail: string; vitals?: Vitals; error?: string;
};

export const roleLabels: Record<Role, string> = {
  phc: 'PHC Referral Desk', hospital: 'Hospital Command', ambulance: 'Ambulance Crew',
  wall: 'ER Arrival Board', admin: 'Network Operations',
};
export const labels: Record<string, string> = {
  requested: 'Awaiting hospital', accepted: 'Accepted', en_route: 'En route', arrived: 'Arrived',
  handed_over: 'Handed over', declined: 'Declined', expired: 'Expired', cancelled: 'Cancelled',
  available: 'Available', reserved: 'Reserved', occupied: 'Occupied', cleaning: 'Cleaning',
  out_of_service: 'Out of service', urgent: 'Urgent', time_sensitive: 'Time-sensitive', routine: 'Routine',
  unit_updated: 'Resource updated', picked_up: 'Pickup confirmed', eta_updated: 'ETA updated',
  prealert_acknowledged: 'Pre-arrival alert acknowledged', facility_added: 'Facility added',
  resource_configured: 'Resource configured', staff_added: 'Staff account added', staff_enabled: 'Staff access enabled',
  staff_disabled: 'Staff access disabled', rerouted: 'Destination changed', observation: 'Crew observation',
};

const timeFormat = new Intl.DateTimeFormat('en-IN', { timeZone: 'Asia/Kolkata', hour: '2-digit', minute: '2-digit', hourCycle: 'h23' });
const dateFormat = new Intl.DateTimeFormat('en-IN', { timeZone: 'Asia/Kolkata', day: 'numeric', month: 'short' });
export const clock = (value: string | Date) => timeFormat.format(new Date(value));
export const dateTime = (value: string) => dateFormat.format(new Date(value)) + ', ' + clock(value);
export const minutesSince = (value: string) => Math.max(0, Math.floor((Date.now() - +new Date(value)) / 60_000));
export const relative = (value: string) => {
  const minutes = minutesSince(value);
  if (minutes === 0) return 'Just now';
  if (minutes < 60) return minutes + ' min ago';
  if (minutes < 1440) return Math.floor(minutes / 60) + ' hr ago';
  return dateTime(value);
};
export const isStale = (value: string) => Date.now() - +new Date(value) >= 30 * 60_000;
export const eta = (value: string | null) => value
  ? Math.max(0, Math.ceil((+new Date(value) - Date.now()) / 60_000)) + ' min'
  : 'ETA pending';
