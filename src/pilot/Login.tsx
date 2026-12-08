import { useEffect, useState, type FormEvent } from 'react';
import { Activity, Ambulance, ArrowRight, Building2, CirclePlus, Monitor, Settings2 } from 'lucide-react';
import { api, ApiError } from './api';
import type { User } from './model';
import { Button, Logo } from './ui';

const workspaces = [
  { id: 'phc', title: 'PHC referral desk', icon: CirclePlus },
  { id: 'ambulance', title: 'Ambulance crew', icon: Ambulance },
  { id: 'hospital', title: 'Hospital command', icon: Building2 },
  { id: 'doon', title: 'Doon hospital', icon: Building2 },
  { id: 'wall', title: 'Arrival board', icon: Monitor },
  { id: 'admin', title: 'Network operations', icon: Settings2 },
];

export function Login({ onLogin }: { onLogin: (user: User) => Promise<void> }) {
  const [access, setAccess] = useState<'loading' | 'demo' | 'staff' | 'unavailable'>('loading');
  const [check, setCheck] = useState(0);
  useEffect(() => {
    let active = true;
    void api<{ demoLogin: boolean }>('config').then(
      (config) => { if (active) setAccess(config.demoLogin ? 'demo' : 'staff'); },
      () => { if (active) setAccess('unavailable'); },
    );
    return () => { active = false; };
  }, [check]);

  function retryConnection() {
    setAccess('loading');
    setCheck((value) => value + 1);
  }
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState('');
  async function signIn(address: string, secret: string, source: string) {
    setBusy(source);
    setError('');
    try {
      const response = await api<{ user: User }>('login', { email: address, password: secret });
      await onLogin(response.user);
    } catch (error) {
      setError(error instanceof ApiError ? error.message : 'The pilot server could not be reached. Check the connection and try again.');
    } finally {
      setBusy('');
    }
  }
  function submit(event: FormEvent) {
    event.preventDefault();
    void signIn(email, password, 'form');
  }
  return <main className="login-page">
    <section className="login-story">
      <Logo />
      <div className="login-story-body">
        <span className="login-context"><span /> Dehradun referral network</span>
        <h1>Emergency referrals,<br />from first contact<br />to handover.</h1>
        <p>A connected workspace for referring clinicians, ambulance crews, and receiving teams.</p>
      </div>
      <div className="login-route" aria-label="Primary health centre to ambulance to hospital">
        <div><CirclePlus size={22} /><span>Primary care</span></div><i /><div><Ambulance size={22} /><span>In transit</span></div><i />
        <div><Building2 size={22} /><span>Receiving ER</span></div>
      </div>
      <span className="login-footer">Sanjeevani Grid <span>·</span> Dehradun, Uttarakhand</span>
    </section>
    <section className="login-form-area">
      <div className="login-form-wrap">
        <span className="login-mobile-brand"><Logo /></span>
        <span className="sign-in-icon"><Activity size={24} /></span>
        <h2>Sign in to your workspace</h2>
        <p>Use the account assigned to your care team.</p>
        <form className="fields" onSubmit={submit}>
          <label>Work email<input type="email" value={email} onChange={(event) => setEmail(event.target.value)} autoComplete="username" placeholder="name@facility.org" required /></label>
          <label>Password<input type="password" value={password} onChange={(event) => setPassword(event.target.value)} autoComplete="current-password" placeholder="Enter your password" required /></label>
          {error && <div role="alert" className="feedback danger-text">{error}</div>}
          <Button type="submit" disabled={!!busy}>{busy === 'form' ? 'Signing in…' : 'Sign in'}<ArrowRight size={17} /></Button>
        </form>
        {access === 'loading' && <p className="pilot-access feedback" role="status">Checking pilot access…</p>}
        {access === 'unavailable' && <div className="pilot-access">
          <p className="feedback" role="status">The pilot server could not be reached. Try again once the server is running.</p>
          <Button tone="secondary" onClick={retryConnection}>Retry connection</Button>
        </div>}
        {access === 'demo' && <div className="pilot-access"><div><strong>Explore the pilot</strong><span>Sample accounts and facilities</span></div>
          <div className="pilot-options">{workspaces.map(({ id, title, icon: Icon }) =>
            <button key={id} disabled={!!busy} onClick={() => void signIn(id + '@sanjeevani.test', 'SanjeevaniPilot26', id)}>
              <Icon size={16} />{busy === id ? 'Opening…' : title}</button>)}</div></div>}
      </div>
    </section>
  </main>;
}
