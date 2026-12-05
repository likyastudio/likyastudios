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

type Overview = {id: string; items: number; photos: number; noPrice: number; gaps: number; owners: number; pending: number};

/** What is still missing before a venue's menu can go on the tables. */
function Checklist({v, o}: {v: Venue; o?: Overview}) {
  if (!o) return null;
  const steps: [boolean, string][] = [
    [o.items > 0, o.items > 0 ? `Menü girildi (${o.items} ürün, ${o.photos} fotoğraflı)` : 'Menü boş: “Kağıt menüden aktar” ile başlayın'],
    [o.items > 0 && o.noPrice === 0, o.noPrice ? `${o.noPrice} üründe fiyat yok` : 'Fiyatlar tamam'],
    ...(v.langs.length > 1 ? ([[o.items > 0 && o.gaps === 0, o.gaps ? `${o.gaps} eksik çeviri` : 'Çeviriler tamam']] as [boolean, string][]) : []),
    [!!(v.logo || v.info.phone || v.info.whatsapp), v.logo ? 'Logo yüklendi' : v.info.phone || v.info.whatsapp ? 'İletişim bilgisi var (logo yok)' : 'Logo ve iletişim bilgisi yok'],
    [o.owners > 0, o.owners ? 'Sahip hesabı aktif' : o.pending ? 'Sahip daveti gönderildi, kurulum bekliyor' : 'Sahip hesabı yok'],
    [v.published, v.published ? 'Yayında' : 'Yayında değil'],
  ];
  const done = steps.filter(([ok]) => ok).length;
  return (
    <div style={{display: 'grid', gap: 4}}>
      <span className="p-hint">
        Hazırlık: {done}/{steps.length}
      </span>
      <ul className="p-checklist">
        {steps.map(([ok, label]) => (
          <li key={label} className={ok ? 'is-done' : ''}>
            <span aria-hidden="true">{ok ? '✓' : '○'}</span> {label}
          </li>
        ))}
      </ul>
    </div>
  );
}

export function AdminView({
  venues,
  reloadMe,
  toast,
  open,
}: {
  venues: Venue[];
  reloadMe: () => Promise<void>;
  toast: (t: string) => void;
  open: (venueId: string, tab: 'menu' | 'scan' | 'info' | 'qr') => void;
}) {
  const [overview, setOverview] = useState<Overview[]>([]);
  useEffect(() => {
    api<Overview[]>('GET', 'admin/overview')
      .then(setOverview)
      .catch(() => undefined);
  }, [venues]);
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
          <Checklist v={v} o={overview.find((o) => o.id === v.id)} />
          <div className="p-row">
            <button className="p-btn is-small" onClick={() => open(v.id, 'menu')}>
              Menüyü düzenle
            </button>
            <button className="p-btn is-ghost is-small" onClick={() => open(v.id, 'scan')}>
              Kağıt menüden aktar
            </button>
            <button className="p-btn is-ghost is-small" onClick={() => open(v.id, 'qr')}>
              QR / masa kartı
            </button>
            <a className="p-btn is-ghost is-small" href={`/m/${v.slug}`} target="_blank" rel="noopener">
              Menüyü aç ↗
            </a>
          </div>
          <VenueUsers venue={v} toast={toast} />
          <details>
            <summary className="p-hint" style={{cursor: 'pointer'}}>İşletmeyi sil</summary>
            <p className="p-hint">Menü, fotoğraflar ve sahip hesapları kalıcı olarak silinir; basılı QR kodlar çalışmaz. Bu işlem geri alınamaz.</p>
            <button
              className="p-btn is-danger is-small"
              onClick={async () => {
                const typed = prompt(`Silmek için işletmenin adresini yazın: ${v.slug}`);
                if (typed === null) return;
                try {
                  await api('DELETE', `admin/venues/${v.id}`, {confirm: typed.trim()});
                  await reloadMe();
                  toast('İşletme silindi');
                } catch (err) {
                  setError(errText(err));
                }
              }}
            >
              “{v.name}” işletmesini sil
            </button>
          </details>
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
