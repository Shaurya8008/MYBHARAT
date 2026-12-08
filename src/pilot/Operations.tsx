import { useState, type FormEvent } from 'react';
import { BedDouble, Building2, UserPlus } from 'lucide-react';
import { api } from './api';
import { roleLabels, type Workspace } from './model';
import { useAction, type Refresh } from './Transfers';
import { Button, Modal, SectionTitle, Timeline } from './ui';

export function Operations({ data, page, refresh }: { data: Workspace; page: string; refresh: Refresh }) {
  const [mode, setMode] = useState('');
  const [role, setRole] = useState('phc');
  const state = useAction(refresh);
  const facilities = data.facilities || [];
  const staff = data.staff || [];
  const title = page === 'facilities' ? 'Facilities' : page === 'staff' ? 'Staff access' : 'Audit history';
  function open(action: string) { state.setError(''); setMode(action); }
  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const values = Object.fromEntries(new FormData(event.currentTarget));
    try { await state.run(() => api('operations', { ...values, action: mode })); setMode(''); } catch {}
  }
  async function access(id: string, enabled: boolean) {
    try { await state.run(() => api('operations', { action: 'access', staffId: id, enabled })); } catch {}
  }
  return <>
    <div className="page-heading"><div><h1>{title}</h1><p>Manage access and receiving capacity across the referral network.</p></div>
      {page === 'facilities' && <div className="button-row">
        <Button tone="secondary" onClick={() => open('resource')}><BedDouble size={17} />Add resource</Button>
        <Button onClick={() => open('facility')}><Building2 size={17} />Add facility</Button></div>}
      {page === 'staff' && <Button onClick={() => open('staff')}><UserPlus size={17} />Add staff account</Button>}</div>
    {!mode && state.error && <p className="feedback danger-text" role="alert">{state.error}</p>}
    {page === 'audit' ? <section className="panel admin-panel"><SectionTitle title="Recent activity" description="Network changes and workflow events in IST." />
      <Timeline events={data.events || []} showSeconds /></section> :
      <section className="panel"><SectionTitle title={title} /><div className="table-scroll"><table className="resource-table">
        {page === 'staff' ? <><thead><tr><th scope="col">Name</th><th scope="col">Workspace</th><th scope="col">Facility</th><th scope="col">Access</th></tr></thead>
          <tbody>{staff.map((person) => <tr key={person.id}><td><strong>{person.name}</strong></td>
            <td>{roleLabels[person.role]}</td><td>{person.facilityName || 'Network'}</td><td>{person.role === 'admin' ? 'Administrator' :
              <Button tone="quiet" disabled={state.busy} onClick={() => void access(person.id, !person.enabled)}>
                {person.enabled ? 'Disable access' : 'Restore access'}</Button>}</td></tr>)}</tbody></> :
          <><thead><tr><th scope="col">Facility</th><th scope="col">Type</th><th scope="col">Location</th></tr></thead>
            <tbody>{facilities.map((facility) => <tr key={facility.id}><td><strong>{facility.name}</strong></td>
              <td className="capitalize">{facility.kind}</td><td>{facility.location}</td></tr>)}</tbody></>}
      </table></div></section>}
    {mode && <Modal title={mode === 'staff' ? 'Add staff account' : mode === 'resource' ? 'Add resource' : 'Add facility'} close={() => setMode('')}>
      <form className="fields" onSubmit={submit}>
        {mode === 'staff' && <>
          <label>Name<input name="name" required maxLength={70} /></label>
          <label>Email<input name="email" type="email" required /></label>
          <label>Temporary password<input name="password" type="password" required minLength={12} autoComplete="new-password" /></label>
          <label>Workspace role<select name="role" value={role} onChange={(event) => setRole(event.target.value)}>
            {(['phc', 'hospital', 'ambulance', 'wall'] as const).map((item) => <option key={item} value={item}>{roleLabels[item]}</option>)}</select></label>
        </>}
        {mode === 'facility' && <>
          <label>Facility name<input name="name" required maxLength={100} /></label>
          <label>Location<input name="location" required maxLength={85} /></label>
          <label>Facility type<select name="kind"><option value="hospital">Hospital</option><option value="phc">Primary health centre</option><option value="ambulance">Ambulance</option></select></label>
        </>}
        {mode === 'resource' && <>
          <label>Resource code<input name="code" required maxLength={30} /></label>
          <label>Ward<input name="ward" required maxLength={70} /></label>
          <label>Resource type<select name="kind"><option value="bed">Bed</option><option value="ventilator">Ventilator</option></select></label>
          <p className="feedback">New resources start out of service until hospital staff confirm their status.</p>
        </>}
        {mode !== 'facility' && <label>Facility<select key={mode + role} name="facilityId" required defaultValue="">
          <option value="" disabled>Select a facility</option>
          {facilities.filter((item) => item.kind === (mode === 'resource' || role === 'wall' ? 'hospital' : role))
            .map((item) => <option key={item.id} value={item.id}>{item.name}</option>)}</select></label>}
        {state.error && <p className="feedback danger-text" role="alert">{state.error}</p>}
        <Button type="submit" disabled={state.busy}>Save {mode === 'staff' ? 'account' : mode}</Button>
      </form>
    </Modal>}
  </>;
}
