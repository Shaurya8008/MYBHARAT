import { useRef, useState, type FormEvent } from 'react';
import { ArrowRight, BedDouble, Building2, CirclePlus, ClipboardList, Clock3, FileText, MapPin } from 'lucide-react';
import { api } from './api';
import { clock, dateTime, displayVitals, eta, formVitals, isStale, labels, relative, type EventRecord, type Facility, type Transfer, type Unit, type Workspace } from './model';
import { Badge, Button, Empty, Modal, RowAction, SectionTitle, TimeStamp, Timeline, VitalsFields } from './ui';

export type Refresh = () => Promise<void>;
export type Action = (operation: () => Promise<unknown>) => Promise<void>;

export function useAction(refresh: Refresh) {
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const run: Action = async (operation) => {
    setBusy(true);
    setError('');
    try {
      await operation();
      await refresh();
    } catch (error) {
      setError(error instanceof Error ? error.message : 'The update could not be completed.');
      throw error;
    } finally {
      setBusy(false);
    }
  };
  return { busy, error, run, setError };
}

export const perform = (id: string, action: string, data: object = {}) =>
  api('transfers/' + id + '/actions', { action, ...data });

export function TransferList({ transfers, onOpen, showDestination = true, emptyTitle = 'No referrals in this view' }: {
  transfers: Transfer[]; onOpen: (id: string) => void; showDestination?: boolean; emptyTitle?: string;
}) {
  if (!transfers.length) return <Empty title={emptyTitle}>New referrals will appear here as they are submitted.</Empty>;
  return <div className="transfer-list">
    {transfers.map((item) => <button className="transfer-row" key={item.id} onClick={() => onOpen(item.id)}>
      <span className="transfer-row-icon"><ClipboardList size={18} /></span>
      <span className="transfer-main"><strong>{item.patient_label}</strong>
        <small>{item.id} · {showDestination ? item.hospital_name : item.phc_name}</small></span>
      <Badge value={item.priority} /><Badge value={item.status} /><ArrowRight size={16} className="transfer-arrow" />
    </button>)}
  </div>;
}

export function CaseDetails({ transfer, events }: { transfer: Transfer; events: EventRecord[] }) {
  return <>
    <div className="case-status"><Badge value={transfer.priority} /><Badge value={transfer.status} /></div>
    <div className="case-summary"><FileText size={18} /><div><strong>Referral summary</strong><p>{transfer.summary}</p>{displayVitals(transfer.initial_vitals) && <p>{displayVitals(transfer.initial_vitals)}</p>}</div></div>
    <dl className="case-facts">
      <div><dt>Referring facility</dt><dd>{transfer.phc_name}</dd></div>
      <div><dt>Receiving hospital</dt><dd>{transfer.hospital_name}</dd></div>
      <div><dt>Assigned ambulance</dt><dd>{transfer.ambulance_name || 'Unassigned'}</dd></div>
      <div><dt>Requested resources</dt><dd>Bed{transfer.needs_ventilator && ' and ventilator'}</dd></div>
      {transfer.bed_code && <div><dt>Reserved capacity</dt><dd>{transfer.bed_code}{transfer.ventilator_code && ' · ' + transfer.ventilator_code}</dd></div>}
      {transfer.status === 'requested' && transfer.request_expires_at &&
        <div><dt>Response due</dt><dd>{dateTime(transfer.request_expires_at)} IST</dd></div>}
      {transfer.status === 'accepted' && transfer.hold_expires_at &&
        <div><dt>Reservation expires</dt><dd>{dateTime(transfer.hold_expires_at)} IST</dd></div>}
      {transfer.eta_at && ['en_route', 'arrived'].includes(transfer.status) &&
        <div><dt>Reported arrival time</dt><dd>{clock(transfer.eta_at)} IST</dd></div>}
    </dl>
    <h3 className="timeline-title">Transfer timeline <span>IST</span></h3>
    <Timeline events={events} showSeconds />
  </>;
}

function NewReferral({ facilities, close, refresh, open }: { facilities: Facility[]; close: () => void; refresh: Refresh; open: (id: string) => void }) {
  const action = useAction(refresh);
  const requestId = useRef<string>();
  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    let id = '';
    requestId.current ||= crypto.randomUUID();
    try {
      await action.run(async () => {
        ({ id } = await api<{ id: string }>('transfers', {
          patientLabel: form.get('patient'), summary: form.get('summary'), priority: form.get('priority'),
          vitals: formVitals(form), requestId: requestId.current,
          hospitalId: form.get('hospital'), ambulanceId: form.get('ambulance'), needsVentilator: form.has('ventilator'),
        }));
      });
      close();
      open(id);
    } catch {}
  }
  return <Modal title="Create referral" description="Send a case and resource request to a receiving hospital." close={close}>
    <form className="fields" onSubmit={submit}>
      <div className="field-pair"><label>Case label<input name="patient" placeholder="e.g. Transfer case 1042" maxLength={65} required /></label>
        <label>Clinical priority<select name="priority" required defaultValue=""><option value="" disabled>Select priority</option>
          <option value="urgent">Urgent</option><option value="time_sensitive">Time-sensitive</option><option value="routine">Routine</option></select></label></div>
      <label>Referral summary<textarea name="summary" placeholder="Reason for transfer, current condition, vitals and stabilization already completed" maxLength={1000} required rows={4} /></label>
      <VitalsFields />
      <label>Receiving hospital<select name="hospital" required defaultValue=""><option value="" disabled>Select a hospital</option>
        {facilities.filter((facility) => facility.kind === 'hospital').map((facility) =>
          <option key={facility.id} value={facility.id}>{facility.name} · {facility.available_beds || 0} recently confirmed beds</option>)}</select></label>
      <label>Assigned ambulance<select name="ambulance" required defaultValue=""><option value="" disabled>Select a crew</option>
        {facilities.filter((facility) => facility.kind === 'ambulance').map((facility) =>
          <option key={facility.id} value={facility.id}>{facility.name}</option>)}</select></label>
      <label className="checkbox-label"><input name="ventilator" type="checkbox" />Request a ventilator with the bed</label>
      {action.error && <p className="feedback danger-text" role="alert">{action.error}</p>}
      <div className="form-actions"><Button tone="secondary" onClick={close} type="button">Cancel</Button>
        <Button disabled={action.busy} type="submit">Send referral <ArrowRight size={16} /></Button></div>
    </form>
  </Modal>;
}

function CaseActions({ transfer, role, units, hospitals, refresh }: {
  transfer: Transfer; role: 'phc' | 'hospital'; units: Unit[]; hospitals: Facility[]; refresh: Refresh;
}) {
  const state = useAction(refresh);
  const [mode, setMode] = useState('');
  const { status, id } = transfer;
  const phc = role === 'phc';
  const canRedirect = phc && !['arrived', 'handed_over', 'cancelled'].includes(status);
  const canCancel = canRedirect && !transfer.picked_up_at;
  const canRespond = !phc && status === 'requested';
  const canReceive = !phc && status === 'arrived';
  const canAcknowledge = !phc && status === 'en_route' && !transfer.prealert_ack_at && transfer.eta_at &&
    +new Date(transfer.eta_at) - Date.now() <= 15 * 60_000;
  const eligibleBeds = units.filter((unit) => unit.kind === 'bed' && unit.status === 'available');
  const eligibleVents = units.filter((unit) => unit.kind === 'ventilator' && unit.status === 'available');
  if (!(canRedirect || canRespond || canReceive || canAcknowledge)) return null;
  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    const data = Object.fromEntries(form.entries());
    try {
      await state.run(() => perform(id, mode, data));
      setMode('');
    } catch {}
  }
  return <div className="case-actions">
    <div className="button-row">
      {canRespond && <><Button onClick={() => { state.setError(''); setMode('accept'); }}>Accept and reserve</Button>
        <Button tone="secondary" onClick={() => { state.setError(''); setMode('decline'); }}>Decline request</Button></>}
      {canRedirect && <Button tone="secondary" onClick={() => { state.setError(''); setMode('reroute'); }}>Change destination</Button>}
      {canCancel && <Button tone="quiet" onClick={() => { state.setError(''); setMode('cancel'); }}>Cancel referral</Button>}
      {canAcknowledge && <Button tone="secondary" disabled={state.busy} onClick={() => {
        void state.run(() => perform(id, 'acknowledge')).catch(() => {});
      }}>Acknowledge arrival alert</Button>}
      {canReceive && <Button onClick={() => { state.setError(''); setMode('handover'); }}>Confirm handover</Button>}
    </div>
    {!mode && state.error && <p className="feedback danger-text" role="alert">{state.error}</p>}
    {mode && <form className="fields inline-form" onSubmit={submit}>
      {mode === 'accept' && <>
        <label>Reserve bed<select name="bedId" required defaultValue=""><option value="" disabled>Select an available bed</option>
          {eligibleBeds.map((unit) => <option key={unit.id} value={unit.id}>{unit.code} · {unit.ward}{isStale(unit.confirmed_at) ? ' · Confirm availability' : ''}</option>)}</select></label>
        {transfer.needs_ventilator && <label>Reserve ventilator<select name="ventilatorId" required defaultValue=""><option value="" disabled>Select an available ventilator</option>
          {eligibleVents.map((unit) => <option key={unit.id} value={unit.id}>{unit.code}{isStale(unit.confirmed_at) ? ' · Confirm availability' : ''}</option>)}</select></label>}
        {(!eligibleBeds.length || (transfer.needs_ventilator && !eligibleVents.length)) && <p className="feedback">Required capacity is currently unavailable. You can decline the request or update the inventory.</p>}
      </>}
      {mode === 'reroute' && <label>Receiving hospital<select name="hospitalId" required defaultValue=""><option value="" disabled>Choose a destination</option>
        {hospitals.filter((facility) => facility.id !== transfer.hospital_id || ['declined', 'expired'].includes(status))
          .map((facility) => <option key={facility.id} value={facility.id}>{facility.name}</option>)}</select></label>}
      {(mode === 'decline' || mode === 'cancel') && <label>Reason<textarea name="reason" required maxLength={240} rows={2} /></label>}
      {mode === 'handover' && <label>Handover note (optional)<textarea name="note" maxLength={600} rows={2} /></label>}
      {state.error && <p className="feedback danger-text" role="alert">{state.error}</p>}
      <div className="button-row"><Button type="submit" disabled={state.busy}>{mode === 'reroute' ? 'Send to receiving hospital' : 'Confirm'}</Button>
        <Button tone="quiet" type="button" onClick={() => setMode('')}>Back</Button></div>
    </form>}
  </div>;
}

export function TransferDialog({ transfer, data, role, close, refresh }: {
  transfer: Transfer; data: Workspace; role: 'phc' | 'hospital'; close: () => void; refresh: Refresh;
}) {
  return <Modal title={transfer.patient_label} description={transfer.id} close={close}>
    <CaseDetails transfer={transfer} events={(data.events || []).filter((event) => event.transfer_id === transfer.id)} />
    <CaseActions key={transfer.id + transfer.status} transfer={transfer} role={role} units={data.units || []}
      hospitals={(data.facilities || []).filter((item) => item.kind === 'hospital')} refresh={refresh} />
  </Modal>;
}

export function PhcDashboard({ data, page, refresh }: { data: Workspace; page: string; refresh: Refresh }) {
  const [creating, setCreating] = useState(false);
  const [selected, setSelected] = useState('');
  const [filter, setFilter] = useState('open');
  const transfers = data.transfers || [];
  const hospitals = (data.facilities || []).filter((facility) => facility.kind === 'hospital');
  const open = transfers.filter((item) => !['handed_over', 'cancelled'].includes(item.status));
  const needsAttention = open.filter((item) => ['declined', 'expired'].includes(item.status));
  const displayed = filter === 'open' ? open : filter === 'attention' ? needsAttention : transfers;
  const detail = transfers.find((item) => item.id === selected);
  return <>
    <div className="page-heading"><div><h1>{page === 'hospitals' ? 'Receiving hospitals' : 'Referral desk'}</h1>
      <p>{page === 'hospitals' ? 'Review confirmed capacity across your network.' : 'Create a referral and follow each transfer through handover.'}</p></div>
      <Button onClick={() => setCreating(true)}><CirclePlus size={18} />New referral</Button></div>
    {page !== 'hospitals' && <section className="panel">
      <SectionTitle title="Referrals" action={<div className="segmented">
        <button className={filter === 'open' ? 'active' : ''} onClick={() => setFilter('open')}>Open <span>{open.length}</span></button>
        {needsAttention.length > 0 && <button className={filter === 'attention' ? 'active' : ''} onClick={() => setFilter('attention')}>Needs action <span>{needsAttention.length}</span></button>}
        <button className={filter === 'all' ? 'active' : ''} onClick={() => setFilter('all')}>All referrals</button></div>} />
      <TransferList transfers={displayed} onOpen={setSelected} />
    </section>}
    <section className="panel network-panel">
      <SectionTitle title="Hospital availability" description="Capacity counts include resources confirmed within the last 30 minutes." />
      <div className="facility-grid">{hospitals.map((facility) => <article className="facility-card" key={facility.id}>
        <span className="facility-icon"><Building2 size={21} /></span><h3>{facility.name}</h3>
        <p><MapPin size={13} />{facility.location}</p>
        <div className="capacity-row"><span><BedDouble size={16} />{facility.available_beds ?? 0} beds</span>
          <span>{facility.available_vents ?? 0} ventilators</span></div>
        <small>{facility.last_confirmed ? 'Last confirmation ' + relative(facility.last_confirmed) : 'Awaiting first confirmation'}
          {!!facility.stale_units && ' · ' + facility.stale_units + ' to reconfirm'}</small>
      </article>)}</div>
    </section>
    {creating && <NewReferral facilities={data.facilities || []} close={() => setCreating(false)} refresh={refresh} open={(id) => { setFilter('all'); setSelected(id); }} />}
    {detail && <TransferDialog transfer={detail} data={data} role="phc" close={() => setSelected('')} refresh={refresh} />}
  </>;
}

export function ArrivalList({ transfers, onOpen }: { transfers: Transfer[]; onOpen: (id: string) => void }) {
  const incoming = transfers.filter((item) => ['accepted', 'en_route', 'arrived'].includes(item.status))
    .sort((first, second) => (first.eta_at || 'z').localeCompare(second.eta_at || 'z'));
  if (!incoming.length) return <Empty title="No arrivals in progress">Accepted referrals and their crew-reported ETAs will appear here.</Empty>;
  return <div className="arrival-list">{incoming.map((item) =>
    <article key={item.id}><div><strong>{item.patient_label}</strong><small>{item.bed_code || 'Bed pending'} · {item.ambulance_name}</small></div>
      <div><Badge value={item.status} /><small><Clock3 size={13} />{item.status === 'arrived' ? 'At receiving ER' : eta(item.eta_at)}</small></div>
      <RowAction open={() => onOpen(item.id)}>View</RowAction>
    </article>)}</div>;
}

export function UnitDetails({ unit, events, transfer, close, refresh }: {
  unit: Unit; events: EventRecord[]; transfer?: Transfer; close: () => void; refresh: Refresh;
}) {
  const state = useAction(refresh);
  const [status, setStatus] = useState(unit.status);
  async function update(body: object) {
    try { await state.run(() => api('units/' + unit.id, body)); } catch {}
  }
  return <Modal title={unit.code} description={unit.ward + ' · ' + (unit.kind === 'bed' ? 'Bed' : 'Ventilator')} close={close}>
    <div className="case-status"><Badge value={unit.status} />{isStale(unit.confirmed_at) && unit.status === 'available' && <span className="subtle-alert">Confirmation due</span>}</div>
    <dl className="case-facts">
      <div><dt>Status changed</dt><dd><TimeStamp value={unit.changed_at} /></dd></div>
      <div><dt>Availability last confirmed</dt><dd><TimeStamp value={unit.confirmed_at} /></dd></div>
      <div><dt>Last updated by</dt><dd>{unit.actor}</dd></div>
      {transfer && <div><dt>Assigned referral</dt><dd>{transfer.id}{transfer.hold_expires_at && ' · hold until ' + clock(transfer.hold_expires_at) + ' IST'}</dd></div>}
    </dl>
    <div className="inline-form fields">
      {unit.status !== 'reserved' && <form className="fields" onSubmit={(event) => { event.preventDefault(); void update({ status }); }}>
        <label>Resource status<select value={status} onChange={(event) => setStatus(event.target.value as Unit['status'])}>
          {['available', 'occupied', 'cleaning', 'out_of_service'].map((item) => <option value={item} key={item}>{labels[item]}</option>)}</select></label>
        <div className="button-row"><Button type="submit" disabled={state.busy || unit.status === status}>Update status</Button>
          <Button tone="secondary" type="button" disabled={state.busy} onClick={() => void update({ confirm: true })}>Confirm current status</Button></div>
      </form>}
      {unit.status === 'reserved' && <Button tone="secondary" disabled={state.busy} onClick={() => void update({ confirm: true })}>Confirm reservation status</Button>}
      {state.error && <p className="feedback danger-text" role="alert">{state.error}</p>}
    </div>
    <h3 className="timeline-title">Resource history <span>IST</span></h3><Timeline events={events} showSeconds />
  </Modal>;
}
