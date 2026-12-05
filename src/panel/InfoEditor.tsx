import {useState, type FormEvent} from 'react';
import {MENU_LANGS, type MenuLang, type Venue, type VenueInfo} from '../shared/menu-model';
import {api} from './api';
import {ErrorNote, Field, errText} from './PanelApp';

export function InfoEditor({venue, onSaved}: {venue: Venue; onSaved: () => Promise<void>}) {
  const [name, setName] = useState(venue.name);
  const [langs, setLangs] = useState<MenuLang[]>(venue.langs);
  const [defaultLang, setDefaultLang] = useState<MenuLang>(venue.defaultLang);
  const [info, setInfo] = useState<VenueInfo>(venue.info);
  const [published, setPublished] = useState(venue.published);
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
      await api('PATCH', `venues/${venue.id}`, {name, langs, defaultLang, info, published});
      await onSaved();
    } catch (err) {
      setError(errText(err));
    } finally {
      setBusy(false);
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
