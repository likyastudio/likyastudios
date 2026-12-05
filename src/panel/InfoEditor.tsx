import {useRef, useState, type FormEvent} from 'react';
import {MENU_LANGS, THEMES, imageUrl, type MenuLang, type ThemeId, type Venue, type VenueInfo} from '../shared/menu-model';
import {api} from './api';
import {coverImage, logoImage} from './images';
import {ErrorNote, Field, errText} from './PanelApp';

const SWATCHES = ['#2a1f14', '#a8481c', '#b8862b', '#2f5d50', '#1f4e79', '#6b2d5c', '#9b1c31', '#3a3a3a'];

export function InfoEditor({venue, onSaved}: {venue: Venue; onSaved: () => Promise<void>}) {
  const [name, setName] = useState(venue.name);
  const [langs, setLangs] = useState<MenuLang[]>(venue.langs);
  const [defaultLang, setDefaultLang] = useState<MenuLang>(venue.defaultLang);
  const [info, setInfo] = useState<VenueInfo>(venue.info);
  const [published, setPublished] = useState(venue.published);
  const [accent, setAccent] = useState(venue.accent ?? '');
  const [theme, setTheme] = useState<ThemeId>(venue.theme ?? 'klasik');
  const [logoBusy, setLogoBusy] = useState(false);
  const logoInput = useRef<HTMLInputElement>(null);
  const coverInput = useRef<HTMLInputElement>(null);
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const set = (k: keyof VenueInfo) => (e: {target: {value: string}}) => setInfo({...info, [k]: e.target.value});

  function toggleLang(code: MenuLang) {
    const next = langs.includes(code) ? langs.filter((l) => l !== code) : MENU_LANGS.map((l) => l.code).filter((c) => c === code || langs.includes(c));
    if (!next.length) return;
    setLangs(next);
    if (!next.includes(defaultLang)) setDefaultLang(next[0]);
  }

  async function submit(e: FormEvent) {
    e.preventDefault();
    setBusy(true);
    setError(null);
    try {
      await api('PATCH', `venues/${venue.id}`, {name, langs, defaultLang, info, published, accent, theme});
      await onSaved();
    } catch (err) {
      setError(errText(err));
    } finally {
      setBusy(false);
    }
  }

  async function changeImage(kind: 'logo' | 'cover', file: File | undefined) {
    if (!file) return;
    setLogoBusy(true);
    setError(null);
    try {
      await api('PUT', `venues/${venue.id}/${kind}`, {image: kind === 'logo' ? await logoImage(file) : await coverImage(file)});
      await onSaved();
    } catch (err) {
      setError(errText(err));
    } finally {
      setLogoBusy(false);
    }
  }

  async function removeImage(kind: 'logo' | 'cover') {
    if (!confirm(kind === 'logo' ? 'Logo kaldırılsın mı?' : 'Kapak fotoğrafı kaldırılsın mı?')) return;
    setLogoBusy(true);
    try {
      await api('DELETE', `venues/${venue.id}/${kind}`);
      await onSaved();
    } catch (err) {
      setError(errText(err));
    } finally {
      setLogoBusy(false);
    }
  }

  return (
    <form className="p-main" style={{padding: 0}} onSubmit={submit}>
      <ErrorNote error={error} />
      <section className="p-card">
        <h2>Yayın</h2>
        <label className="p-toggle">
          <input type="checkbox" checked={published} onChange={(e) => setPublished(e.target.checked)} />
          {published ? 'Menü yayında: QR’ı okutan herkes görür' : 'Menü yayında değil: yalnızca siz önizleyebilirsiniz'}
        </label>
        <p className="p-hint">Menü adresi: likya.studio/m/{venue.slug} · Bu adres QR koda basılır ve değişmez.</p>
      </section>

      <section className="p-card">
        <h2>İşletme ve diller</h2>
        <Field label="İşletme adı">
          <input value={name} onChange={(e) => setName(e.target.value)} maxLength={120} required />
        </Field>
        <fieldset className="p-field" style={{border: 0, padding: 0, margin: 0}}>
          <legend>Menü dilleri</legend>
          <div className="p-row">
            {MENU_LANGS.map((l) => (
              <label key={l.code} className="p-check">
                <input type="checkbox" checked={langs.includes(l.code)} onChange={() => toggleLang(l.code)} />
                {l.name}
              </label>
            ))}
          </div>
          <span className="p-hint">Bir dilin çevirisi eksikse misafir o yazıyı ana dilde görür.</span>
        </fieldset>
        {langs.length > 1 && (
          <Field label="Ana dil" hint="Misafirin telefon dili menüde yoksa bu dil açılır.">
            <select value={defaultLang} onChange={(e) => setDefaultLang(e.target.value as MenuLang)}>
              {langs.map((code) => (
                <option key={code} value={code}>
                  {MENU_LANGS.find((l) => l.code === code)?.name}
                </option>
              ))}
            </select>
          </Field>
        )}
      </section>

      <section className="p-card">
        <h2>Menü teması</h2>
        <p className="p-hint">Misafirin gördüğü menünün görünüşü. Çeviriler, fiyatlar ve “bitti” işaretleri her temada aynı çalışır. Seçiminiz “Kaydet” ile uygulanır.</p>
        <div className="p-themes" role="radiogroup" aria-label="Menü teması">
          {THEMES.map((t) => (
            <label key={t.id} className={'p-theme' + (theme === t.id ? ' is-on' : '')}>
              <input type="radio" name="theme" checked={theme === t.id} onChange={() => setTheme(t.id)} />
              <span className={`p-theme__swatch t-${t.id}`} aria-hidden="true">
                <i />
                <i />
                <i />
              </span>
              <strong>{t.name}</strong>
              <span className="p-hint">{t.hint}</span>
            </label>
          ))}
        </div>
        <div className="p-row">
          <a className="p-btn is-ghost is-small" href={`/m/${venue.slug}?tema=${theme}`} target="_blank" rel="noopener">
            Seçili temayla önizle ↗
          </a>
          <a
            className="p-btn is-ghost is-small"
            href={`https://wa.me/905457760557?text=${encodeURIComponent(`Merhaba, ${venue.name} (likya.studio/m/${venue.slug}) için mekânımıza özel menü tasarımı hakkında bilgi almak istiyorum.`)}`}
            target="_blank"
            rel="noopener"
          >
            Mekânınıza özel tasarım (ücretli) →
          </a>
        </div>
        <div className="p-row">
          <div className="p-logo" style={{width: 128}}>{venue.cover ? <img src={imageUrl(venue.cover)} alt="Kapak fotoğrafı" style={{objectFit: 'cover'}} /> : <span className="p-muted">Kapak yok</span>}</div>
          <input ref={coverInput} type="file" accept="image/*" hidden onChange={(e) => (changeImage('cover', e.target.files?.[0]), (e.target.value = ''))} />
          <button type="button" className="p-btn is-ghost" disabled={logoBusy} onClick={() => coverInput.current?.click()}>
            {venue.cover ? 'Kapak fotoğrafını değiştir' : 'Kapak fotoğrafı yükle'}
          </button>
          {venue.cover && (
            <button type="button" className="p-btn is-ghost" disabled={logoBusy} onClick={() => removeImage('cover')}>
              Kaldır
            </button>
          )}
        </div>
        <span className="p-hint">Kapak, menünün en üstünde geniş görünür: mekânınız, manzaranız ya da imza tabağınız. Yatay çekin. Hemen kaydedilir.</span>
      </section>

      <section className="p-card">
        <h2>Logo ve renk</h2>
        <p className="p-hint">Logo menünün başında ve masa kartlarında görünür. Renk; dil, buton ve başlık şeridinde kullanılır.</p>
        <div className="p-row">
          <div className="p-logo">{venue.logo ? <img src={imageUrl(venue.logo)} alt={`${venue.name} logosu`} /> : <span className="p-muted">Logo yok</span>}</div>
          <input ref={logoInput} type="file" accept="image/png,image/jpeg,image/webp" hidden onChange={(e) => (changeImage('logo', e.target.files?.[0]), (e.target.value = ''))} />
          <button type="button" className="p-btn is-ghost" disabled={logoBusy} onClick={() => logoInput.current?.click()}>
            {logoBusy ? 'Yükleniyor…' : venue.logo ? 'Logoyu değiştir' : 'Logo yükle'}
          </button>
          {venue.logo && (
            <button type="button" className="p-btn is-ghost" disabled={logoBusy} onClick={() => removeImage('logo')}>
              Kaldır
            </button>
          )}
        </div>
        <span className="p-hint">Kare ya da yatay, şeffaf zeminli PNG en iyisidir. Logo hemen kaydedilir.</span>
        <fieldset className="p-field" style={{border: 0, padding: 0, margin: 0}}>
          <legend>Marka rengi</legend>
          <div className="p-row">
            {SWATCHES.map((c) => (
              <button key={c} type="button" className="p-swatch" style={{background: c}} aria-label={c} aria-pressed={accent === c} onClick={() => setAccent(c)} />
            ))}
            <label className="p-check">
              <input type="color" value={accent || '#2a1f14'} onChange={(e) => setAccent(e.target.value)} /> Özel renk
            </label>
            {accent && (
              <button type="button" className="p-btn is-ghost is-small" onClick={() => setAccent('')}>
                Varsayılan
              </button>
            )}
          </div>
          <span className="p-hint">Seçili: {accent || 'varsayılan (koyu kahve)'} · Değişiklik “Kaydet” ile uygulanır.</span>
        </fieldset>
      </section>

      <section className="p-card">
        <h2>Misafire gösterilen bilgiler</h2>
        <p className="p-hint">Boş bıraktığınız alanlar menüde görünmez.</p>
        <div className="p-grid2">
          <Field label="Wi-Fi adı">
            <input value={info.wifiName ?? ''} onChange={set('wifiName')} maxLength={64} autoComplete="off" />
          </Field>
          <Field label="Wi-Fi şifresi" hint="Menüde herkese açık görünür.">
            <input value={info.wifiPassword ?? ''} onChange={set('wifiPassword')} maxLength={64} autoComplete="off" />
          </Field>
          <Field label="Telefon">
            <input value={info.phone ?? ''} onChange={set('phone')} inputMode="tel" placeholder="+90 …" maxLength={40} />
          </Field>
          <Field label="WhatsApp">
            <input value={info.whatsapp ?? ''} onChange={set('whatsapp')} inputMode="tel" placeholder="+90 …" maxLength={40} />
          </Field>
          <Field label="Instagram kullanıcı adı">
            <input value={info.instagram ?? ''} onChange={set('instagram')} placeholder="@isletmeniz" maxLength={60} />
          </Field>
          <Field label="Google Haritalar linki" hint="Haritada “Paylaş” ile kopyaladığınız link.">
            <input value={info.mapsUrl ?? ''} onChange={set('mapsUrl')} inputMode="url" placeholder="https://maps.app.goo.gl/…" maxLength={500} />
          </Field>
        </div>
        <Field label="Adres">
          <input value={info.address ?? ''} onChange={set('address')} maxLength={300} />
        </Field>
        <Field label="Çalışma saatleri" hint="Örneğin: Her gün 12.00–00.00">
          <input value={info.hours ?? ''} onChange={set('hours')} maxLength={300} />
        </Field>
        {langs.map((code) => (
          <Field key={code} label={`Menünün başındaki not (${MENU_LANGS.find((l) => l.code === code)?.name})`} hint={code === defaultLang ? 'Örneğin: Servis ücreti alınmaz. Glutensiz seçenekler için sorun.' : undefined}>
            <textarea value={info.note?.[code] ?? ''} onChange={(e) => setInfo({...info, note: {...(info.note ?? {}), [code]: e.target.value}})} maxLength={400} />
          </Field>
        ))}
      </section>

      <div>
        <button className="p-btn" disabled={busy}>
          {busy ? 'Kaydediliyor…' : 'Kaydet'}
        </button>
      </div>
    </form>
  );
}
