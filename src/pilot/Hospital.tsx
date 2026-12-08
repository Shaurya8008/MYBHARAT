import { useState } from 'react';
import { Ambulance, ArrowRight, BedDouble, CheckCircle2, ClipboardList, HeartPulse, Search, Timer } from 'lucide-react';
import { clock, dateTime, eta, isStale, labels, relative, type Transfer, type Unit, type Workspace } from './model';
import { ArrivalList, TransferDialog, TransferList, UnitDetails, type Refresh } from './Transfers';
import { Badge, Empty, RowAction, SectionTitle } from './ui';

function BedBoard({ units, open }: { units: Unit[]; open: (id: string) => void }) {
  const [kind, setKind] = useState('bed');
  const [status, setStatus] = useState('all');
  const [search, setSearch] = useState('');
  const subset = units.filter((unit) => unit.kind === kind && (status === 'all' || unit.status === status) &&
    (unit.code + ' ' + unit.ward).toLowerCase().includes(search.trim().toLowerCase()));
  return <section className="panel resource-panel">
    <SectionTitle title="Resource board" description="Status changes and staff confirmations are tracked separately." />
    <div className="resource-toolbar">
      <div className="segmented"><button className={kind === 'bed' ? 'active' : ''} onClick={() => setKind('bed')}><BedDouble size={15} />Beds</button>
        <button className={kind === 'ventilator' ? 'active' : ''} onClick={() => setKind('ventilator')}><HeartPulse size={15} />Ventilators</button></div>
      <div className="resource-tools"><label className="search"><Search size={16} /><input aria-label="Search resources" placeholder="Find a resource" value={search} onChange={(event) => setSearch(event.target.value)} /></label>
        <select aria-label="Filter by status" value={status} onChange={(event) => setStatus(event.target.value)}>
          <option value="all">All statuses</option>{['available', 'reserved', 'occupied', 'cleaning', 'out_of_service']
            .map((value) => <option key={value} value={value}>{labels[value]}</option>)}</select></div>
    </div>
    {subset.length ? <div className="table-scroll"><table className="resource-table">
      <thead><tr><th scope="col">Resource</th><th scope="col">Status</th><th scope="col">Status since</th><th scope="col">Last confirmed</th><th scope="col">Updated by</th><th scope="col"><span className="sr-only">Actions</span></th></tr></thead>
      <tbody>{subset.map((unit) => <tr key={unit.id}>
        <td><strong>{unit.code}</strong><small>{unit.ward}</small></td>
        <td><Badge value={unit.status} /></td>
        <td><time dateTime={unit.changed_at} title={dateTime(unit.changed_at) + ' IST'}>{dateTime(unit.changed_at)}</time><small>{relative(unit.changed_at)}</small></td>
        <td><time dateTime={unit.confirmed_at} title={dateTime(unit.confirmed_at) + ' IST'}>{dateTime(unit.confirmed_at)}</time>
          {unit.status === 'available' && isStale(unit.confirmed_at) ? <small className="warning-text">Confirmation due</small> : <small>{relative(unit.confirmed_at)}</small>}</td>
        <td>{unit.actor}</td><td><RowAction open={() => open(unit.id)}>Manage <span className="sr-only">{unit.code}</span></RowAction></td>
      </tr>)}</tbody>
    </table></div> : <Empty title="No matching resources">Try another status or search term.</Empty>}
    <div className="table-footer"><span>{subset.length} {kind === 'bed' ? (subset.length === 1 ? 'bed' : 'beds') : (subset.length === 1 ? 'ventilator' : 'ventilators')}</span>
      <span>All times in IST</span></div>
  </section>;
}

function Metric({ icon: Icon, label, value, context, tone }: {
  icon: typeof BedDouble; label: string; value: number; context: string; tone: string;
}) {
  return <div className="metric"><div><span>{label}</span><i className={'metric-icon ' + tone}><Icon size={18} /></i></div>
    <strong>{value}</strong><small>{context}</small></div>;
}

export function HospitalDashboard({ data, page, refresh }: { data: Workspace; page: string; refresh: Refresh }) {
  const [selected, setSelected] = useState('');
  const [selectedUnit, setSelectedUnit] = useState('');
  const [filter, setFilter] = useState('all');
  const transfers = data.transfers || [];
  const units = data.units || [];
  const beds = units.filter((unit) => unit.kind === 'bed');
  const available = beds.filter((unit) => unit.status === 'available' && !isStale(unit.confirmed_at)).length;
  const requests = transfers.filter((item) => item.status === 'requested');
  const reserved = beds.filter((unit) => unit.status === 'reserved').length;
  const arrivals = transfers.filter((item) => ['en_route', 'arrived'].includes(item.status)).length;
  const transfer = transfers.find((item) => item.id === selected);
  const unit = units.find((item) => item.id === selectedUnit);
  const showOverview = page === 'overview';
  const alerts = transfers.filter((item) => item.status === 'en_route' && !item.prealert_ack_at && item.eta_at &&
    +new Date(item.eta_at) - Date.now() <= 15 * 60_000);
  return <>
    <div className="page-heading">
      <div><h1>{page === 'beds' ? 'Beds & resources' : page === 'referrals' ? 'Referral queue' : 'ER command centre'}</h1>
        <p>{page === 'beds' ? 'Manage capacity and verify availability before accepting referrals.' :
          page === 'referrals' ? 'Review requests, prepare for arrivals, and confirm handovers.' :
            'A live view of referrals, arrivals, and receiving capacity.'}</p></div>
      <span className="date-chip"><Timer size={15} />{new Intl.DateTimeFormat('en-IN', {
        timeZone: 'Asia/Kolkata', weekday: 'short', day: 'numeric', month: 'long',
      }).format(new Date())}</span>
    </div>
    {alerts.length > 0 && page !== 'beds' && <div className="notice arrival-alert"><Timer size={19} />
      <div><strong>{alerts.length === 1 ? 'Arrival within 15 minutes' : alerts.length + ' arrivals within 15 minutes'}</strong>
        <span>{alerts.map((item) => item.id).join(' · ')}</span></div>
      <RowAction open={() => setSelected(alerts[0].id)}>Review arrival</RowAction></div>}
    {showOverview && <>
      <div className="metric-grid">
        <Metric label="Available beds" value={available} context={'Recently confirmed of ' + beds.length + ' beds'} icon={BedDouble} tone="mint" />
        <Metric label="Reserved beds" value={reserved} context="Held for incoming referrals" icon={CheckCircle2} tone="lavender" />
        <Metric label="New referrals" value={requests.length} context="Awaiting a decision" icon={ClipboardList} tone="amber" />
        <Metric label="Active arrivals" value={arrivals} context="En route or at the ER" icon={Ambulance} tone="blue" />
      </div>
      <div className="overview-grid">
        <section className="panel"><SectionTitle title="Incoming requests" description="Referrals waiting for resource confirmation." />
          <TransferList transfers={requests} onOpen={setSelected} showDestination={false} emptyTitle="No incoming requests" />
        </section>
        <section className="panel"><SectionTitle title="Expected arrivals" description="Based on crew-reported ETAs." />
          <ArrivalList transfers={transfers} onOpen={setSelected} />
        </section>
      </div>
    </>}
    {page === 'referrals' && <section className="panel">
      <SectionTitle title="Hospital referrals" action={<select aria-label="Filter referrals" value={filter} onChange={(event) => setFilter(event.target.value)}>
        <option value="all">All referrals</option><option value="requested">Awaiting review</option><option value="en_route">En route</option>
        <option value="arrived">Arrived</option><option value="handed_over">Handed over</option></select>} />
      <TransferList transfers={filter === 'all' ? transfers : transfers.filter((item) => item.status === filter)} onOpen={setSelected} showDestination={false} />
    </section>}
    {(showOverview || page === 'beds') && <BedBoard units={units} open={setSelectedUnit} />}
    {transfer && <TransferDialog transfer={transfer} data={data} role="hospital" close={() => setSelected('')} refresh={refresh} />}
    {unit && <UnitDetails unit={unit} events={(data.unitEvents || []).filter((event) => event.unit_id === unit.id)} close={() => setSelectedUnit('')}
      refresh={refresh} transfer={transfers.find((item) => (item.bed_code === unit.code || item.ventilator_code === unit.code) && ['accepted', 'en_route', 'arrived'].includes(item.status))} />}
  </>;
}

export function WallDashboard({ data }: { data: Workspace }) {
  const arrivals = data.arrivals || [];
  return <div className="wall-view">
    <div className="page-heading"><div><h1>Expected arrivals</h1><p>Receiving bay assignments and crew-reported arrival times.</p></div><span className="wall-clock">{clock(new Date())} <small>IST</small></span></div>
    <section className="panel wall-list">{arrivals.length ? arrivals.map((item) => <article key={item.id}>
      <div><strong>{item.id}</strong><small>Receiving bay {item.bed_code || 'pending'}</small></div>
      <Badge value={item.priority} /><Badge value={item.status} /><div><strong>{item.status === 'arrived' ? 'At ER' : eta(item.eta_at)}</strong>
        {item.eta_at && <small>{clock(item.eta_at)} IST</small>}</div><ArrowRight size={23} />
      </article>) : <Empty title="No arrivals in progress">Accepted referrals will appear here.</Empty>}</section>
  </div>;
}
