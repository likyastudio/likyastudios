import {useCallback, useEffect, useState, type FormEvent, type ReactNode} from 'react';
import {api, ApiError, getMe, getMenu, type User} from './api';
import {MenuEditor} from './MenuEditor';
import {InfoEditor} from './InfoEditor';
import {QrView} from './QrView';
import {AdminView} from './AdminView';
import {ScanView} from './ScanView';
import type {FullMenu, Venue} from '../shared/menu-model';

export function Field({label, hint, children}: {label: string; hint?: string; children: ReactNode}) {
  return (
    <label className="p-field">
      {label}
      {children}
      {hint && <span className="p-hint">{hint}</span>}
    </label>
  );
}

export function ErrorNote({error}: {error: string | null}) {
  return error ? (
    <p className="p-alert is-error" role="alert">
      {error}
    </p>
  ) : null;
}

export const errText = (e: unknown) => (e instanceof ApiError || e instanceof Error ? e.message : 'Bir hata oldu.');

let toastTimer: ReturnType<typeof setTimeout> | undefined;
export function useToast() {
  const [text, setText] = useState('');
  const show = useCallback((t: string) => {
    setText(t);
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => setText(''), 2400);
  }, []);
  const node = text ? (
    <p className="p-toast" role="status">
      {text}
    </p>
  ) : null;
  return {show, node};
}

function Login({onDone}: {onDone: () => void}) {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  async function submit(e: FormEvent) {
    e.preventDefault();
    setBusy(true);
    setError(null);
    try {
      await api('POST', 'login', {email, password});
      onDone();
    } catch (err) {
      setError(errText(err));
    } finally {
      setBusy(false);
    }
  }
  return (
    <main className="p-center">
      <form className="p-card p-auth" onSubmit={submit}>
        <p className="p-brand">
          <img src="/brand/logo-192.png" alt="" width="28" height="28" /> Likya Menü <small>panel</small>
        </p>
        <h1 className="p-card__title" style={{fontFamily: 'var(--font-display)', fontSize: 'var(--text-xl)', margin: 0}}>
          Giriş yapın
        </h1>
        <ErrorNote error={error} />
        <Field label="E-posta">
          <input type="email" value={email} onChange={(e) => setEmail(e.target.value)} autoComplete="username" required />
        </Field>
        <Field label="Şifre">
          <input type="password" value={password} onChange={(e) => setPassword(e.target.value)} autoComplete="current-password" required />
        </Field>
        <button className="p-btn" disabled={busy}>
          {busy ? 'Giriş yapılıyor…' : 'Giriş yap'}
        </button>
        <p className="p-hint">Şifrenizi mi unuttunuz? Likya Studios’a WhatsApp’tan yazın; size yeni bir şifre belirleme linki gönderelim.</p>
      </form>
    </main>
  );
}

function Setup({token, onDone}: {token: string; onDone: () => void}) {
  const [info, setInfo] = useState<{email: string | null; role: string; venue: string | null} | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [again, setAgain] = useState('');
  const [busy, setBusy] = useState(false);
  useEffect(() => {
    api<{email: string | null; role: string; venue: string | null}>('GET', `setup?token=${encodeURIComponent(token)}`)
      .then(setInfo)
      .catch((e) => setError(errText(e)));
  }, [token]);
  async function submit(e: FormEvent) {
    e.preventDefault();
    if (password !== again) return setError('Şifreler aynı değil.');
    setBusy(true);
    setError(null);
    try {
      await api('POST', 'setup', {token, email, password});
      history.replaceState({}, '', '/panel');
      onDone();
    } catch (err) {
      setError(errText(err));
    } finally {
      setBusy(false);
    }
  }
  return (
    <main className="p-center">
      <form className="p-card p-auth" onSubmit={submit}>
        <p className="p-brand">
          <img src="/brand/logo-192.png" alt="" width="28" height="28" /> Likya Menü <small>panel</small>
        </p>
        <h1 style={{fontFamily: 'var(--font-display)', fontSize: 'var(--text-xl)', margin: 0}}>Şifrenizi belirleyin</h1>
        {info && (
          <p className="p-muted">
            {info.role === 'admin' ? 'Likya Studios yönetici hesabı.' : `${info.venue ?? 'İşletmeniz'} için panel hesabı.`} Bu link tek kullanımlıktır.
          </p>
        )}
        <ErrorNote error={error} />
        {info && (
          <>
            {info.email ? (
              <Field label="E-posta">
                <input value={info.email} readOnly autoComplete="username" />
              </Field>
            ) : (
              <Field label="E-posta" hint="Giriş yaparken bu adresi kullanacaksınız.">
                <input type="email" value={email} onChange={(e) => setEmail(e.target.value)} autoComplete="username" required />
              </Field>
            )}
            <Field label="Yeni şifre" hint="En az 10 karakter.">
              <input type="password" value={password} onChange={(e) => setPassword(e.target.value)} autoComplete="new-password" minLength={10} required />
            </Field>
            <Field label="Yeni şifre (tekrar)">
              <input type="password" value={again} onChange={(e) => setAgain(e.target.value)} autoComplete="new-password" minLength={10} required />
            </Field>
            <button className="p-btn" disabled={busy}>
              {busy ? 'Kaydediliyor…' : 'Şifreyi kaydet ve giriş yap'}
            </button>
          </>
        )}
      </form>
    </main>
  );
}

function PasswordCard() {
  const [current, setCurrent] = useState('');
  const [next, setNext] = useState('');
  const [msg, setMsg] = useState<{ok: boolean; text: string} | null>(null);
  async function submit(e: FormEvent) {
    e.preventDefault();
    try {
      await api('POST', 'password', {current, next});
      setCurrent('');
      setNext('');
      setMsg({ok: true, text: 'Şifreniz değişti.'});
    } catch (err) {
      setMsg({ok: false, text: errText(err)});
    }
  }
  return (
    <form className="p-card" onSubmit={submit}>
      <h2>Şifre değiştir</h2>
      {msg && <p className={'p-alert ' + (msg.ok ? 'is-ok' : 'is-error')}>{msg.text}</p>}
      <div className="p-grid2">
        <Field label="Mevcut şifre">
          <input type="password" value={current} onChange={(e) => setCurrent(e.target.value)} autoComplete="current-password" required />
        </Field>
        <Field label="Yeni şifre" hint="En az 10 karakter.">
          <input type="password" value={next} onChange={(e) => setNext(e.target.value)} autoComplete="new-password" minLength={10} required />
        </Field>
      </div>
      <div>
        <button className="p-btn">Şifreyi değiştir</button>
      </div>
    </form>
  );
}

type Tab = 'menu' | 'scan' | 'info' | 'qr' | 'admin' | 'account';

function Dashboard({user, venues, reloadMe}: {user: User; venues: Venue[]; reloadMe: () => Promise<void>}) {
  const [venueId, setVenueId] = useState<string | null>(() => localStorage.getItem('lm_venue') ?? venues[0]?.id ?? null);
  const [tab, setTab] = useState<Tab>(venues.length ? 'menu' : user.role === 'admin' ? 'admin' : 'account');
  const [menu, setMenu] = useState<FullMenu | null>(null);
  const [error, setError] = useState<string | null>(null);
  const toast = useToast();

  const activeId = venues.some((v) => v.id === venueId) ? venueId : venues[0]?.id ?? null;
  const reload = useCallback(async () => {
    if (!activeId) return setMenu(null);
    try {
      setMenu(await getMenu(activeId));
      setError(null);
    } catch (e) {
      setError(errText(e));
    }
  }, [activeId]);
  useEffect(() => {
    void reload();
  }, [reload]);

  async function logout() {
    await api('POST', 'logout', {}).catch(() => undefined);
    location.href = '/panel';
  }

  const tabs: [Tab, string][] = [
    ...(activeId
      ? ([
          ['menu', 'Menü'],
          ['scan', 'Kağıt menüden aktar'],
          ['info', 'İşletme bilgileri'],
          ['qr', 'QR kod'],
        ] as [Tab, string][])
      : []),
    ...(user.role === 'admin' ? ([['admin', 'İşletmeler']] as [Tab, string][]) : []),
    ['account', 'Hesabım'],
  ];

  return (
    <>
      <header className="p-top">
        <div className="p-wrap p-top__row">
          <a className="p-brand" href="/panel">
            <img src="/brand/logo-192.png" alt="" width="28" height="28" /> Likya Menü <small>panel</small>
          </a>
          {venues.length > 1 && (
            <select
              className="p-input"
              style={{width: 'auto', minHeight: 36}}
              aria-label="İşletme"
              value={activeId ?? ''}
              onChange={(e) => {
                setVenueId(e.target.value);
                localStorage.setItem('lm_venue', e.target.value);
                if (tab === 'admin' || tab === 'account') setTab('menu');
              }}
            >
              {venues.map((v) => (
                <option key={v.id} value={v.id}>
                  {v.name}
                </option>
              ))}
            </select>
          )}
          {venues.length === 1 && <strong>{venues[0].name}</strong>}
          <span className="p-spacer" />
          <span className="p-muted">{user.email}</span>
          <button className="p-btn is-ghost is-small" onClick={logout}>
            Çıkış
          </button>
        </div>
        <nav className="p-wrap p-tabs" aria-label="Panel bölümleri">
          {tabs.map(([id, label]) => (
            <button key={id} className="p-btn is-tab is-small" aria-pressed={tab === id} onClick={() => setTab(id)}>
              {label}
            </button>
          ))}
        </nav>
      </header>
      <main className="p-wrap p-main">
        <ErrorNote error={error} />
        {tab === 'menu' && menu && <MenuEditor menu={menu} reload={reload} toast={toast.show} />}
        {tab === 'scan' && menu && (
          <ScanView
            menu={menu}
            onImported={async (msg) => {
              await reload();
              setTab('menu');
              toast.show(msg);
            }}
          />
        )}
        {tab === 'info' && menu && (
          <InfoEditor
            venue={menu.venue}
            onSaved={async () => {
              await Promise.all([reload(), reloadMe()]);
              toast.show('Kaydedildi');
            }}
          />
        )}
        {tab === 'qr' && menu && <QrView venue={menu.venue} />}
        {tab === 'admin' && user.role === 'admin' && (
          <AdminView
            venues={venues}
            reloadMe={reloadMe}
            toast={toast.show}
            open={(id, t) => {
              setVenueId(id);
              localStorage.setItem('lm_venue', id);
              setTab(t);
              window.scrollTo(0, 0);
            }}
          />
        )}
        {tab === 'account' && <PasswordCard />}
      </main>
      {toast.node}
    </>
  );
}

export function PanelApp() {
  const token = new URLSearchParams(location.search).get('kurulum');
  const [state, setState] = useState<{loading: boolean; user: User | null; venues: Venue[]}>({loading: true, user: null, venues: []});
  const [setupToken, setSetupToken] = useState(token);

  const reloadMe = useCallback(async () => {
    try {
      const me = await getMe();
      setState({loading: false, user: me.user, venues: me.venues});
    } catch {
      setState({loading: false, user: null, venues: []});
    }
  }, []);
  useEffect(() => {
    void reloadMe();
  }, [reloadMe]);

  if (setupToken)
    return (
      <Setup
        token={setupToken}
        onDone={() => {
          setSetupToken(null);
          void reloadMe();
        }}
      />
    );
  if (state.loading) return <main className="p-center p-muted">Yükleniyor…</main>;
  if (!state.user) return <Login onDone={reloadMe} />;
  return <Dashboard user={state.user} venues={state.venues} reloadMe={reloadMe} />;
}
