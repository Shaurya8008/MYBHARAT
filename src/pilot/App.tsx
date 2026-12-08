import { useCallback, useEffect, useRef, useState } from 'react';
import { Activity, Ambulance, BedDouble, Building2, ChevronRight, ClipboardList, CloudOff, Database, History, LayoutDashboard, LogOut, RefreshCw, UsersRound } from 'lucide-react';
import { api, ApiError, clearCrewCache, readCrewCache, readOutbox, removeObservation, writeCrewCache, writeObservation } from './api';
import { roleLabels, type PendingObservation, type Role, type User, type Vitals, type Workspace } from './model';
import { AmbulanceDashboard } from './Ambulance';
import { HospitalDashboard, WallDashboard } from './Hospital';
import { Login } from './Login';
import { Operations } from './Operations';
import { PhcDashboard } from './Transfers';
import { Logo } from './ui';

const navigation = {
  phc: [{ id: 'referrals', label: 'Referrals', icon: ClipboardList }, { id: 'hospitals', label: 'Hospitals', icon: Building2 }],
  hospital: [{ id: 'overview', label: 'Overview', icon: LayoutDashboard }, { id: 'referrals', label: 'Referrals', icon: ClipboardList },
    { id: 'beds', label: 'Beds & resources', icon: BedDouble }],
  ambulance: [{ id: 'assignments', label: 'Assignments', icon: Ambulance }, { id: 'outbox', label: 'Observation outbox', icon: Database }, { id: 'history', label: 'Completed', icon: History }],
  wall: [{ id: 'arrivals', label: 'Arrival board', icon: Activity }],
  admin: [{ id: 'facilities', label: 'Facilities', icon: Building2 }, { id: 'staff', label: 'Staff access', icon: UsersRound },
    { id: 'audit', label: 'Audit history', icon: History }],
} satisfies Record<Role, { id: string; label: string; icon: typeof Activity }[]>;

export function PilotApp() {
  const [user, setUser] = useState<User | null>(null);
  const [data, setData] = useState<Workspace | null>(null);
  const [page, setPage] = useState('');
  const [booting, setBooting] = useState(true);
  const [connected, setConnected] = useState(navigator.onLine);
  const [issue, setIssue] = useState('');
  const [queue, setQueue] = useState<PendingObservation[]>([]);
  const owner = useRef<User | null>(null);
  const isFlushing = useRef(false);
  const refreshSequence = useRef(0);

  const enter = useCallback(async (account: User, cached?: Workspace) => {
    owner.current = account;
    setUser(account);
    setPage(navigation[account.role][0].id);
    setData(cached || null);
    setIssue('');
    if (account.role !== 'ambulance') {
      setQueue([]);
      await clearCrewCache().catch(() => {});
    } else {
      const pending = await readOutbox(account.id).catch(() => []);
      if (owner.current === account) setQueue(pending);
    }
  }, []);

  const leave = useCallback(() => {
    owner.current = null;
    setUser(null);
    setData(null);
    setQueue([]);
    setIssue('');
    void clearCrewCache().catch(() => {});
  }, []);

  const refresh = useCallback(async () => {
    const account = owner.current;
    if (!account) return;
    const current = ++refreshSequence.current;
    try {
      const snapshot = await api<Workspace>('workspace');
      if (owner.current !== account || current !== refreshSequence.current) return;
      setConnected(true);
      setData(snapshot);
      setIssue('');
      if (account.role === 'ambulance') {
        // Only the active crew workspace can be recovered without the server.
        const assignments = (snapshot.transfers || []).filter((item) => !['handed_over', 'cancelled'].includes(item.status));
        const offlineData = { transfers: assignments,
          events: (snapshot.events || []).filter((event) => assignments.some((item) => item.id === event.transfer_id)) };
        await writeCrewCache(account, offlineData, Date.now() + 4 * 60 * 60_000).catch(() => {
          if (owner.current === account) setIssue('Device storage is unavailable. An offline reload may not recover this workspace.');
        });
      }
    } catch (error) {
      if (owner.current !== account || current !== refreshSequence.current) return;
      if (error instanceof ApiError && error.status === 401) {
        leave();
        return;
      }
      setConnected(false);
      setIssue('Live updates are paused. Your last loaded information remains visible.');
    }
  }, [leave]);

  useEffect(() => {
    let active = true;
    void (async () => {
      try {
        const result = await api<{ user: User }>('session');
        if (active) await enter(result.user);
      } catch (error) {
        if (error instanceof ApiError && error.status === 401) {
          if (active) void clearCrewCache().catch(() => {});
        } else {
          const cached = await readCrewCache().catch(() => undefined);
          if (active && cached && cached.expiresAt > Date.now()) {
            setConnected(false);
            await enter(cached.user, cached.data);
          }
        }
      } finally {
        if (active) setBooting(false);
      }
    })();
    return () => { active = false; };
  }, [enter]);

  const flush = useCallback(async () => {
    const account = owner.current;
    if (account?.role !== 'ambulance' || isFlushing.current || !navigator.onLine) return;
    isFlushing.current = true;
    try {
      const pending = await readOutbox(account.id);
      for (const item of pending.sort((first, second) => first.occurredAt.localeCompare(second.occurredAt))) {
        if (owner.current !== account) return;
        if (item.error) continue;
        try {
          await api('transfers/' + item.transferId + '/observations', {
            clientId: item.clientId, detail: item.detail, vitals: item.vitals, occurredAt: item.occurredAt,
          });
          await removeObservation(item.clientId);
        } catch (error) {
          if (error instanceof ApiError && [400, 403, 404, 409].includes(error.status)) {
            await writeObservation(account.id, { ...item, error: error.message });
          } else break;
        }
      }
      if (owner.current === account) setQueue(await readOutbox(account.id));
    } catch {
      if (owner.current === account) setIssue('Device storage is unavailable. Check saved observations before leaving this session.');
    } finally {
      isFlushing.current = false;
    }
  }, []);

  const synchronize = useCallback(async () => {
    await flush();
    await refresh();
  }, [flush, refresh]);

  useEffect(() => {
    if (!user) return;
    void synchronize();
    const timer = window.setInterval(() => { void synchronize(); }, 5000);
    const onOffline = () => setConnected(false);
    window.addEventListener('online', synchronize);
    window.addEventListener('offline', onOffline);
    return () => {
      window.clearInterval(timer);
      window.removeEventListener('online', synchronize);
      window.removeEventListener('offline', onOffline);
    };
  }, [user, synchronize]);

  async function save(id: string, detail: string, vitals: Vitals) {
    const account = owner.current;
    if (account?.role !== 'ambulance') return;
    await writeObservation(account.id, { clientId: crypto.randomUUID(), transferId: id,
      occurredAt: new Date().toISOString(), detail, vitals });
    setQueue(await readOutbox(account.id));
    void synchronize();
  }

  async function retry(item: PendingObservation) {
    const account = owner.current;
    if (account?.role !== 'ambulance') return;
    await writeObservation(account.id, { ...item, error: undefined });
    setQueue(await readOutbox(account.id));
    await synchronize();
  }

  async function discard(item: PendingObservation) {
    const account = owner.current;
    if (account?.role !== 'ambulance' || !item.error) return;
    await removeObservation(item.clientId);
    setQueue(await readOutbox(account.id));
  }

  async function logout() {
    const account = owner.current;
    if (account?.role === 'ambulance') {
      const pending = await readOutbox(account.id).catch(() => null);
      if (pending === null || pending.length > 0) {
        setIssue('Resolve the observation outbox before signing out. Pending observations are saved on this device.');
        return;
      }
    }
    try {
      await api('logout', {});
      leave();
    } catch {
      setIssue('Sign-out requires a connection. Try again once the server is reachable.');
    }
  }

  if (booting) return <main className="loading"><Logo /><p>Opening workspace…</p></main>;
  if (!user) return <Login onLogin={enter} />;
  const menu = navigation[user.role];
  const currentPage = menu.find((item) => item.id === page);
  const initials = user.name.split(' ').filter((part) => part !== 'Dr.').slice(0, 2).map((part) => part[0]).join('');
  return <div className={'app-shell role-' + user.role}>
    <aside className="sidebar">
      <Logo />
      <div className="workspace-label"><span className="workspace-icon"><Activity size={17} /></span><div>
        <strong>{roleLabels[user.role]}</strong><small>{user.facilityName || 'Dehradun network'}</small></div></div>
      <nav aria-label="Workspace navigation">
        {menu.map(({ id, label, icon: Icon }) => <button key={id} onClick={() => setPage(id)} aria-current={page === id ? 'page' : undefined} className={page === id ? 'active' : ''}>
          <Icon size={18} /><span>{label}</span>{id === 'outbox' && queue.length > 0 && <b>{queue.length}</b>}
        </button>)}
      </nav>
      <div className="sidebar-footer"><div className="pilot-footer"><i /><span>Pilot workspace</span></div>
        <div className="profile"><span className="avatar">{initials}</span><div><strong>{user.name}</strong><small>{roleLabels[user.role]}</small></div>
          <button className="icon-button" title="Sign out" aria-label="Sign out" onClick={() => void logout()}><LogOut size={18} /></button></div>
      </div>
    </aside>
    <div className="main-area">
      <header className="topbar"><div className="breadcrumbs">{roleLabels[user.role]}<ChevronRight size={15} /><strong>{currentPage?.label}</strong></div>
        <div className="top-actions"><span className={'live-status ' + (connected ? '' : 'offline')}>{connected ? <i /> : <CloudOff size={14} />}{connected ? 'Live updates' : 'Connection paused'}</span>
          <button className="icon-button" aria-label="Refresh workspace" title="Refresh workspace" onClick={() => void synchronize()}><RefreshCw size={17} /></button></div></header>
      <main className="workspace-main">
        {issue && <div className="notice" role="status"><CloudOff size={16} />{issue}</div>}
        {!data ? <p className="feedback">{connected ? 'Loading workspace…' : 'Could not reach the server. Reconnect and try again.'}</p>
          : user.role === 'hospital' ? <HospitalDashboard data={data} page={page} refresh={refresh} />
          : user.role === 'phc' ? <PhcDashboard data={data} page={page} refresh={refresh} />
          : user.role === 'ambulance' ? <AmbulanceDashboard data={data} page={page} refresh={refresh} connected={connected} queue={queue} save={save} retry={retry} discard={discard} />
          : user.role === 'wall' ? <WallDashboard data={data} /> : <Operations data={data} page={page} refresh={refresh} />}
      </main>
    </div>
  </div>;
}
