import { useEffect, useState, type FormEvent } from 'react';
import { Ambulance, ArrowRight, Check, Clock3, CloudOff, MapPin, Plus, Radio } from 'lucide-react';
import { dateTime, displayVitals, eta, formVitals, type PendingObservation, type Vitals, type Workspace } from './model';
import { CaseDetails, perform, TransferList, useAction, type Refresh } from './Transfers';
import { Badge, Button, Empty, Modal, SectionTitle, VitalsFields } from './ui';

export function AmbulanceDashboard({ data, page, refresh, connected, queue, save, retry, discard }: {
  data: Workspace; page: string; refresh: Refresh; connected: boolean; queue: PendingObservation[];
  save: (id: string, detail: string, vitals: Vitals) => Promise<void>; retry: (item: PendingObservation) => Promise<void>; discard: (item: PendingObservation) => Promise<void>;
}) {
  const transfers = data.transfers || [];
  const active = transfers.filter((item) => !['handed_over', 'cancelled'].includes(item.status));
  const [selected, setSelected] = useState('');
  const [modal, setModal] = useState('');
  const [removeItem, setRemoveItem] = useState<PendingObservation>();
  const [completedId, setCompletedId] = useState('');
  const [noteError, setNoteError] = useState('');
  const [noteBusy, setNoteBusy] = useState(false);
  const [retryError, setRetryError] = useState('');
  const [retryBusy, setRetryBusy] = useState('');
  const action = useAction(refresh);
  const transfer = transfers.find((item) => item.id === selected) || active[0];
  const completed = transfers.filter((item) => item.status === 'handed_over');
  const completedTransfer = completed.find((item) => item.id === completedId);
  useEffect(() => { setModal(''); setNoteError(''); action.setError(''); }, [transfer?.id]);
  const outboxCount = queue.filter((item) => !item.error).length;
  async function update(name: string, fields?: object) {
    if (!transfer) return;
    try { await action.run(() => perform(transfer.id, name, fields)); setModal(''); } catch {}
  }
  async function submitObservation(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!transfer) return;
    const form = new FormData(event.currentTarget);
    const detail = String(form.get('observation') || '').trim();
    const vitals = formVitals(form);
    if (!detail && !Object.keys(vitals).length) {
      setNoteError('Enter the vitals or observation to save.');
      return;
    }
    setNoteBusy(true);
    setNoteError('');
    try { await save(transfer.id, detail, vitals); setModal(''); }
    catch (error) { setNoteError(error instanceof Error ? error.message : 'Could not save the observation on this device.'); }
    finally { setNoteBusy(false); }
  }
  async function retryObservation(item: PendingObservation) {
    setRetryBusy(item.clientId);
    setRetryError('');
    try { await retry(item); } catch { setRetryError('Could not update this observation on the device.'); }
    finally { setRetryBusy(''); }
  }
  async function removeObservation() {
    if (!removeItem) return;
    setRetryBusy(removeItem.clientId);
    setRetryError('');
    try { await discard(removeItem); setRemoveItem(undefined); }
    catch { setRetryError('Could not remove this observation from the device.'); }
    finally { setRetryBusy(''); }
  }
  return <>
    <div className="page-heading"><div><h1>{page === 'outbox' ? 'Observation outbox' : page === 'history' ? 'Completed transfers' : 'Ambulance workspace'}</h1>
      <p>{page === 'outbox' ? 'Review observations saved on this device and their delivery state.' : page === 'history' ? 'Review crew activity and confirmed handovers.' : 'Confirm pickup, report progress, and complete arrival.'}</p></div>
      <span className={'connection-chip ' + (connected ? 'connected' : 'disconnected')}>{connected ? <Radio size={16} /> : <CloudOff size={16} />}
        {connected ? 'Connected' : 'Offline'}{outboxCount > 0 && ' · ' + outboxCount + ' pending'}</span></div>
    {!connected && <div className="notice"><CloudOff size={18} />Observations can still be saved on this device. Pickup, arrival, and ETA updates require a connection.</div>}
    {page === 'outbox' ? <section className="panel">
      <SectionTitle title="On this device" description="Delivered observations appear in the transfer timeline." />
      {!queue.length ? <Empty title="Outbox is clear" /> : <div className="outbox-list">{queue.map((item) =>
        <article key={item.clientId}><div><strong>{item.transferId}</strong><small>{dateTime(item.occurredAt)} IST</small>
          {item.detail && <p>{item.detail}</p>}{displayVitals(item.vitals) && <p>{displayVitals(item.vitals)}</p>}{item.error && <p className="danger-text">{item.error}</p>}</div>
          <div><Badge value={item.error ? 'Needs attention' : 'Saved on device'} />
            {item.error && <div className="button-row"><Button tone="secondary" disabled={!connected || retryBusy === item.clientId}
              onClick={() => void retryObservation(item)}>Retry delivery</Button>
              <Button tone="quiet" disabled={retryBusy === item.clientId} onClick={() => { setRetryError(''); setRemoveItem(item); }}>Remove locally</Button></div>}</div></article>)}</div>}
      {!removeItem && retryError && <p className="feedback danger-text" role="alert">{retryError}</p>}
    </section> : page === 'history' ? <section className="panel">
      <SectionTitle title="Confirmed handovers" />
      {completed.length ? <TransferList transfers={completed} onOpen={setCompletedId} /> :
        <Empty title="No completed transfers">Handed-over cases appear here when you’re connected.</Empty>}
    </section> : <>
      {active.length > 1 && <label className="transfer-select">Transfer <select value={transfer?.id || ''} onChange={(event) => setSelected(event.target.value)}>
        <option value="" disabled>Select an assignment</option>{active.map((item) => <option value={item.id} key={item.id}>{item.id} · {item.patient_label}</option>)}</select></label>}
      {transfer ? <div className="crew-grid">
        <section className="panel crew-active">
          <div className="crew-header"><span className="crew-icon"><Ambulance size={25} /></span><Badge value={transfer.status} /></div>
          <small className="case-id">{transfer.id}</small><h2>{transfer.patient_label}</h2><Badge value={transfer.priority} />
          <div className="crew-route"><div><span className="origin-dot" /><div><small>Pickup</small><strong>{transfer.phc_name}</strong></div></div>
            <div><MapPin size={17} /><div><small>Receiving hospital</small><strong>{transfer.hospital_name}</strong>
              <span>{transfer.bed_code ? 'Reserved bed ' + transfer.bed_code : 'Awaiting hospital confirmation'}</span></div></div></div>
          {transfer.status === 'en_route' && <div className="crew-eta"><Clock3 size={19} /><strong>{eta(transfer.eta_at)}</strong><Button tone="secondary" disabled={!connected} onClick={() => setModal('eta')}>Update ETA</Button></div>}
          <div className="crew-actions">
            {transfer.status === 'accepted' && <Button disabled={!connected || action.busy} onClick={() => void update('pickup')}>Confirm pickup <ArrowRight size={17} /></Button>}
            {transfer.status === 'en_route' && <Button disabled={!connected || action.busy} onClick={() => setModal('arrive')}><Check size={18} />Mark arrival</Button>}
            {transfer.picked_up_at && !['arrived', 'handed_over', 'cancelled'].includes(transfer.status) &&
              <Button tone="secondary" onClick={() => setModal('observation')}><Plus size={18} />Log observation</Button>}
            {transfer.status === 'arrived' && <div className="notice"><Check size={17} />Arrival logged. Waiting for the ER to confirm handover.</div>}
          </div>
          {action.error && !modal && <p className="feedback danger-text" role="alert">{action.error}</p>}
        </section>
        <section className="panel crew-details"><SectionTitle title="Transfer record" />
          <CaseDetails transfer={transfer} events={(data.events || []).filter((event) => event.transfer_id === transfer.id)} />
        </section>
      </div> : <section className="panel"><Empty title="No assigned transfers">A transfer appears here once the receiving hospital accepts and reserves capacity.</Empty></section>}
    </>}
    {page === 'history' && completedTransfer && <Modal title={completedTransfer.patient_label} description={completedTransfer.id}
      close={() => setCompletedId('')}><CaseDetails transfer={completedTransfer} events={(data.events || [])
        .filter((event) => event.transfer_id === completedTransfer.id)} /></Modal>}
    {page === 'outbox' && removeItem && <Modal title="Remove undelivered observation?"
      description="This will discard the local copy. The receiving hospital has not confirmed receipt."
      close={() => setRemoveItem(undefined)}>
      {retryError && <p className="feedback danger-text" role="alert">{retryError}</p>}
      <div className="form-actions"><Button tone="secondary" onClick={() => setRemoveItem(undefined)}>Keep observation</Button>
        <Button tone="danger" disabled={!!retryBusy} onClick={() => void removeObservation()}>Remove local copy</Button></div>
    </Modal>}
    {modal === 'observation' && <Modal title="Log observation" description={transfer?.id} close={() => setModal('')}>
      <form className="fields" onSubmit={submitObservation}>
        <VitalsFields />
        <label>Intervention or note<textarea name="observation" rows={3} maxLength={800} placeholder="Record what was observed or done" /></label>
        {!connected && <p className="feedback">Saved entries will be sent when connectivity returns.</p>}
        {noteError && <p className="feedback danger-text" role="alert">{noteError}</p>}
        <Button disabled={noteBusy} type="submit">Save observation</Button>
      </form>
    </Modal>}
    {modal === 'eta' && <Modal title="Update ETA" description="Share the remaining travel time with the receiving ER." close={() => setModal('')}>
      <form className="fields" onSubmit={(event) => { event.preventDefault(); void update('eta', { minutes: Number(new FormData(event.currentTarget).get('minutes')) }); }}>
        <label>Minutes to arrival<input name="minutes" type="number" min="0" max="240" required /></label>
        {action.error && <p className="feedback danger-text" role="alert">{action.error}</p>}
        <Button disabled={!connected || action.busy} type="submit">Send ETA</Button>
      </form>
    </Modal>}
    {modal === 'arrive' && <Modal title="Confirm arrival" description={'Mark the crew as arrived at ' + transfer?.hospital_name + '.'} close={() => setModal('')}>
      {action.error && <p className="feedback danger-text" role="alert">{action.error}</p>}
      <Button disabled={!connected || action.busy} onClick={() => void update('arrive')}>Confirm arrival</Button>
    </Modal>}
  </>;
}
