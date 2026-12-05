import {useEffect, useState, type FormEvent} from 'react';
import {MENU_LANGS, slugify, type MenuLang, type Venue} from '../shared/menu-model';
import {api, type AdminUser} from './api';
import {ErrorNote, Field, errText} from './PanelApp';

function InviteLink({link, onClose}: {link: string; onClose: () => void}) {
  const share = `https://wa.me/?text=${encodeURIComponent(`Likya Menü paneliniz hazır. Şifrenizi belirlemek için bu linki açın (7 gün geçerli, tek kullanımlık):\n${link}`)}`;
  return (
    <div className="p-alert is-note" style={{display: 'grid', gap: 8}}>
      <strong>Şifre belirleme linki (7 gün geçerli, tek kullanımlık)</strong>
      <span className="p-link">{link}</span>
      <div className="p-row">
        <button className="p-btn is-small" onClick={() => navigator.clipboard.writeText(link)}>
          Kopyala
        </button>
        <a className="p-btn is-ghost is-small" href={share} target="_blank" rel="noopener">
          WhatsApp’ta paylaş
        </a>
        <button className="p-btn is-ghost is-small" onClick={onClose}>
          Kapat
        </button>
      </div>
      <span className="p-hint">Bu link bir daha gösterilmez. Kaybolursa “Yeni link” ile yenisini üretin.</span>
    </div>
  );
}

function VenueUsers({venue, toast}: {venue: Venue; toast: (t: string) => void}) {
  const [users, setUsers] = useState<AdminUser[]>([]);
  const [email, setEmail] = useState('');
  const [link, setLink] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const load = () => api<AdminUser[]>('GET', `admin/users?venueId=${venue.id}`).then(setUsers).catch((e) => setError(errText(e)));
  useEffect(() => {
    void load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [venue.id]);
  async function invite(e: FormEvent) {
    e.preventDefault();
    try {
      const r = await api<{link: string}>('POST', 'admin/invites', {role: 'owner', venueId: venue.id, email});
      setLink(r.link);
      setEmail('');
      await load();
    } catch (err) {
      setError(errText(err));
    }
  }
  return (
    <div style={{display: 'grid', gap: 8}}>
      <ErrorNote error={error} />
      {users.length > 0 && (
        <table className="p-table">
          <tbody>
            {users.map((u) => (
              <tr key={u.id}>
                <td>{u.email ?? <em className="p-muted">e-posta bekleniyor</em>}</td>
                <td>{u.active ? 'Aktif' : 'Kurulum bekliyor'}</td>
                <td style={{textAlign: 'end'}}>
                  <button
                    className="p-btn is-ghost is-small"
                    onClick={async () => {
                      try {
                        setLink((await api<{link: string}>('POST', `admin/users/${u.id}/reset`, {})).link);
                      } catch (err) {
                        setError(errText(err));
                      }
                    }}
                  >
                    Yeni link
                  </button>{' '}
                  <button
                    className="p-btn is-danger is-small"
                    onClick={async () => {
                      if (!confirm('Bu hesap silinsin mi? Menü silinmez.')) return;
                      await api('DELETE', `admin/users/${u.id}`).catch((err) => setError(errText(err)));
                      await load();
                      toast('Hesap silindi');
                    }}
                  >
                    Sil
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
      {link && <InviteLink link={link} onClose={() => setLink(null)} />}
      <form className="p-row" onSubmit={invite}>
        <input className="p-input" style={{flex: '1 1 220px'}} type="email" placeholder="Sahibin e-postası (isteğe bağlı)" aria-label="Sahibin e-postası" value={email} onChange={(e) => setEmail(e.target.value)} />
        <button className="p-btn is-small">Sahip daveti oluştur</button>
      </form>
    </div>
  );
}

export function AdminView({venues, reloadMe, toast}: {venues: Venue[]; reloadMe: () => Promise<void>; toast: (t: string) => void}) {
  const [name, setName] = useState('');
  const [slug, setSlug] = useState('');
  const [slugTouched, setSlugTouched] = useState(false);
  const [langs, setLangs] = useState<MenuLang[]>(['tr', 'en']);
  const [error, setError] = useState<string | null>(null);
  const [adminLink, setAdminLink] = useState<string | null>(null);

  async function create(e: FormEvent) {
    e.preventDefault();
    try {
      await api('POST', 'admin/venues', {name, slug, langs});
      setName('');
      setSlug('');
      setSlugTouched(false);
      await reloadMe();
      toast('İşletme oluşturuldu');
    } catch (err) {
      setError(errText(err));
    }
  }

  return (
    <>
      <form className="p-card" onSubmit={create}>
        <h2>Yeni işletme</h2>
        <ErrorNote error={error} />
        <div className="p-grid2">
          <Field label="İşletme adı">
            <input
              value={name}
              onChange={(e) => {
                setName(e.target.value);
                if (!slugTouched) setSlug(slugify(e.target.value));
              }}
              maxLength={120}
              required
            />
          </Field>
          <Field label="Menü adresi" hint={`likya.studio/m/${slug || '…'} · QR’a basılır, sonra değiştirilmez.`}>
            <input
              value={slug}
              onChange={(e) => {
                setSlugTouched(true);
                setSlug(e.target.value.toLowerCase());
              }}
              pattern="[a-z0-9][a-z0-9\-]*"
              maxLength={48}
              required
            />
          </Field>
        </div>
        <div className="p-row" role="group" aria-label="Menü dilleri">
          {MENU_LANGS.map((l) => (
            <label key={l.code} className="p-check">
              <input
                type="checkbox"
                checked={langs.includes(l.code)}
                onChange={() => setLangs(langs.includes(l.code) ? langs.filter((x) => x !== l.code) : [...langs, l.code])}
              />
              {l.name}
            </label>
          ))}
        </div>
        <div>
          <button className="p-btn">İşletmeyi oluştur</button>
        </div>
      </form>

      {venues.map((v) => (
        <section key={v.id} className="p-card">
          <div className="p-row">
            <h3>{v.name}</h3>
            <span className={'p-badge' + (v.published ? '' : ' is-warn')}>{v.published ? 'Yayında' : 'Taslak'}</span>
            <span className="p-muted">/m/{v.slug}</span>
            <span className="p-badge">{v.langs.map((l) => l.toUpperCase()).join(' · ')}</span>
          </div>
          <VenueUsers venue={v} toast={toast} />
        </section>
      ))}

      <section className="p-card">
        <h2>Başka bir Likya Studios yöneticisi</h2>
        <p className="p-muted">Yönetici tüm işletmeleri görür ve düzenler. Yalnızca ekibinizden birine verin.</p>
        {adminLink && <InviteLink link={adminLink} onClose={() => setAdminLink(null)} />}
        <div>
          <button
            className="p-btn is-ghost"
            onClick={async () => {
              try {
                setAdminLink((await api<{link: string}>('POST', 'admin/invites', {role: 'admin'})).link);
              } catch (err) {
                setError(errText(err));
              }
            }}
          >
            Yönetici daveti oluştur
          </button>
        </div>
      </section>
    </>
  );
}
