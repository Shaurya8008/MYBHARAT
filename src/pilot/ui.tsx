import { useEffect, useRef } from 'react';
import type { ButtonHTMLAttributes, ReactNode } from 'react';
import { Activity, ArrowDownRight, ArrowRight, Clock3, X } from 'lucide-react';
import { clock, dateTime, displayVitals, labels, type EventRecord } from './model';

export function Logo() {
  return <div className="brand"><span className="brand-icon"><Activity size={21} strokeWidth={2.25} /></span>
    <span>Sanjeevani<span className="brand-grid"> Grid</span><small>EMERGENCY REFERRAL NETWORK</small></span></div>;
}

export function Button({ children, tone = 'primary', ...props }:
  ButtonHTMLAttributes<HTMLButtonElement> & { tone?: 'primary' | 'secondary' | 'quiet' | 'danger' }) {
  return <button {...props} className={'button button-' + tone + (props.className ? ' ' + props.className : '')}>{children}</button>;
}

export function Badge({ value }: { value: string }) {
  return <span className={'badge badge-' + value}><i />{labels[value] || value}</span>;
}

export function Empty({ title, children, action }: { title: string; children?: ReactNode; action?: ReactNode }) {
  return <div className="empty"><span className="empty-icon"><ArrowDownRight size={22} /></span>
    <strong>{title}</strong>{children && <p>{children}</p>}{action}</div>;
}

export function SectionTitle({ title, description, action }: { title: string; description?: string; action?: ReactNode }) {
  return <div className="section-heading"><div><h2>{title}</h2>{description && <p>{description}</p>}</div>{action}</div>;
}

export function Timeline({ events, showSeconds = false }: { events: EventRecord[]; showSeconds?: boolean }) {
  if (!events.length) return <Empty title="No recorded activity" />;
  return <ol className="timeline">
    {events.map((event) => <li key={event.id}>
      <span className="timeline-dot" />
      <div className="timeline-entry"><strong>{labels[event.kind] || event.kind.replace(/_/g, ' ')}</strong>
        {event.detail && <p>{labels[event.detail] || event.detail}</p>}
        {displayVitals(event.vitals) && <p>{displayVitals(event.vitals)}</p>}
        <small>{event.actor || 'System'}{event.facility ? ' · ' + event.facility : ''}</small>
        {event.kind === 'observation' && +new Date(event.recorded_at) - +new Date(event.occurred_at) >= 60_000 &&
          <small>Received {dateTime(event.recorded_at)} IST</small>}
      </div><time dateTime={event.occurred_at} title={dateTime(event.occurred_at) + ' IST'}>
        {showSeconds ? dateTime(event.occurred_at) : clock(event.occurred_at)}
      </time>
    </li>)}
  </ol>;
}

export function Modal({ title, description, children, close }: { title: string; description?: string; children: ReactNode; close: () => void }) {
  const dialog = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    dialog.current?.showModal();
  }, []);
  return <dialog ref={dialog} className="modal" aria-labelledby="modal-title" onCancel={(event) => { event.preventDefault(); close(); }}>
    <div className="modal-heading"><div><h2 id="modal-title">{title}</h2>{description && <p>{description}</p>}</div>
      <button type="button" className="icon-button" onClick={close} aria-label="Close dialog"><X size={20} /></button></div>
    <div className="modal-body">{children}</div>
  </dialog>;
}

export function TimeStamp({ value }: { value: string }) {
  return <span className="timestamp"><Clock3 size={13} /><time dateTime={value}>{dateTime(value)} IST</time></span>;
}

export function RowAction({ children, open }: { children: ReactNode; open: () => void }) {
  return <button type="button" className="row-action" onClick={open}>{children}<ArrowRight size={15} /></button>;
}

export function VitalsFields() {
  return <fieldset className="vitals-fields"><legend>Vitals (optional)</legend><div>
    <label>Systolic<input name="systolic" type="number" min="0" max="400" inputMode="numeric" placeholder="mmHg" /></label>
    <label>Diastolic<input name="diastolic" type="number" min="0" max="300" inputMode="numeric" placeholder="mmHg" /></label>
    <label>Pulse<input name="pulse" type="number" min="0" max="400" inputMode="numeric" placeholder="bpm" /></label>
    <label>SpO₂<input name="spo2" type="number" min="0" max="100" inputMode="numeric" placeholder="%" /></label>
  </div></fieldset>;
}
