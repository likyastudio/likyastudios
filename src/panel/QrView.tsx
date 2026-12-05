import {useEffect, useState} from 'react';
import {createPortal} from 'react-dom';
import {imageUrl, type MenuLang, type Venue} from '../shared/menu-model';

const loadQr = () => import('qrcode').then((m) => m.default);
const INK = '#2a1f14';

// Printed on the table cards, in the venue's own menu languages.
const SCAN: Record<MenuLang, {scan: string; table: string}> = {
  tr: {scan: 'Menü için kodu okutun', table: 'Masa'},
  en: {scan: 'Scan for the menu', table: 'Table'},
  ru: {scan: 'Отсканируйте, чтобы открыть меню', table: 'Стол'},
  de: {scan: 'Für die Speisekarte scannen', table: 'Tisch'},
  fr: {scan: 'Scannez pour voir le menu', table: 'Table'},
  ar: {scan: 'امسح الرمز لعرض القائمة', table: 'طاولة'},
};

function save(name: string, href: string) {
  const a = document.createElement('a');
  a.href = href;
  a.download = name;
  a.click();
}

function TableCard({venue, svg, table, short}: {venue: Venue; svg: string; table: number | null; short: string}) {
  const langs = [venue.defaultLang, ...venue.langs.filter((l) => l !== venue.defaultLang)].slice(0, 3);
  return (
    <div className="q-card" style={venue.accent ? {['--q-accent' as string]: venue.accent} : undefined}>
      {venue.logo ? <img className="q-logo" src={imageUrl(venue.logo)} alt="" /> : null}
      <div className="q-name">{venue.name}</div>
      <div className="q-qr" dangerouslySetInnerHTML={{__html: svg}} />
      <div className="q-scan">
        {langs.map((l) => (
          <span key={l} dir={l === 'ar' ? 'rtl' : undefined}>
            {SCAN[l].scan}
          </span>
        ))}
      </div>
      {table !== null && (
        <div className="q-table">
          {SCAN[venue.defaultLang].table} {table}
        </div>
      )}
      <div className="q-url">{short}</div>
    </div>
  );
}

export function QrView({venue}: {venue: Venue}) {
  const url = `https://likya.studio/m/${venue.slug}`;
  const short = url.replace('https://', '');
  const [svg, setSvg] = useState('');
  const [count, setCount] = useState(4);
  const [small, setSmall] = useState(false);
  const [numbered, setNumbered] = useState(false);
  const [first, setFirst] = useState(1);
  useEffect(() => {
    loadQr()
      .then((QR) => QR.toString(url, {type: 'svg', margin: 2, errorCorrectionLevel: 'M', color: {dark: INK, light: '#ffffff'}}))
      .then(setSvg);
  }, [url]);
  const file = `${venue.slug}-qr-menu`;
  const n = Math.max(1, Math.min(100, count || 1));
  const perPage = small ? 8 : 4;
  return (
    <>
      <section className="p-card">
        <h2>QR kod</h2>
        <p className="p-muted">
          Bu kod her zaman{' '}
          <a href={url} target="_blank" rel="noopener">
            {short}
          </a>{' '}
          adresini açar. Menüyü değiştirdiğinizde kodu yeniden bastırmanız gerekmez.
        </p>
        {!venue.published && <p className="p-alert is-note">Menü henüz yayında değil. Kodu basabilirsiniz, ama misafirler menüyü yayına aldığınızda görür.</p>}
        <div className="p-qr" role="img" aria-label={`${venue.name} menüsü için QR kod`} dangerouslySetInnerHTML={{__html: svg}} />
        <div className="p-row">
          <button className="p-btn" disabled={!svg} onClick={() => save(`${file}.svg`, URL.createObjectURL(new Blob([svg], {type: 'image/svg+xml'})))}>
            SVG indir (matbaa için)
          </button>
          <button
            className="p-btn is-ghost"
            disabled={!svg}
            onClick={async () => save(`${file}.png`, await (await loadQr()).toDataURL(url, {width: 1600, margin: 2, color: {dark: INK, light: '#ffffff'}}))}
          >
            PNG indir
          </button>
          <a className="p-btn is-ghost" href={url} target="_blank" rel="noopener">
            Menüyü aç ↗
          </a>
        </div>
        <p className="p-hint">Baskı: kenarı en az 3 cm, açık zemin, kodun çevresinde boşluk. Basmadan önce birkaç telefonla deneyin.</p>
      </section>

      <section className="p-card">
        <h2>Masa kartı yazdır</h2>
        <p className="p-muted">
          İşletme adı, QR kod ve “menü için okutun” yazısı ({venue.langs.length > 1 ? 'menünüzün dillerinde' : 'Türkçe'}) hazır A4 sayfaya dizilir. Normal yazıcıdan basıp kesik çizgilerden kesin; masa standına ya da pleksiye koyun.
        </p>
        <div className="p-row">
          <label className="p-field" style={{maxWidth: 150}}>
            Kart sayısı
            <input className="p-input" type="number" min={1} max={100} value={count} onChange={(e) => setCount(Number(e.target.value))} />
          </label>
          <label className="p-field" style={{maxWidth: 230}}>
            Boyut
            <select value={small ? 'small' : 'big'} onChange={(e) => setSmall(e.target.value === 'small')}>
              <option value="big">Büyük – A4’e 4 kart (A6)</option>
              <option value="small">Küçük – A4’e 8 kart</option>
            </select>
          </label>
        </div>
        <label className="p-toggle">
          <input type="checkbox" checked={numbered} onChange={(e) => setNumbered(e.target.checked)} /> Kartlara masa numarası yaz
        </label>
        {numbered && (
          <label className="p-field" style={{maxWidth: 150}}>
            İlk masa no
            <input className="p-input" type="number" min={1} value={first} onChange={(e) => setFirst(Math.max(1, Number(e.target.value) || 1))} />
          </label>
        )}
        <div className="q-preview" aria-label="Kart önizlemesi">
          {svg && <TableCard venue={venue} svg={svg} table={numbered ? first : null} short={short} />}
        </div>
        <div className="p-row">
          <button className="p-btn" disabled={!svg} onClick={() => window.print()}>
            🖨️ {n} kartı yazdır ({Math.ceil(n / perPage)} sayfa)
          </button>
        </div>
        <p className="p-hint">Yazdırma penceresinde kâğıt A4, ölçek “%100 / Gerçek boyut” olsun. PDF olarak kaydedip matbaaya da gönderebilirsiniz.</p>
      </section>

      {svg &&
        createPortal(
          <div className={`q-print${small ? ' is-small' : ''}`}>
            {Array.from({length: n}, (_, i) => (
              <TableCard key={i} venue={venue} svg={svg} table={numbered ? first + i : null} short={short} />
            ))}
          </div>,
          document.body,
        )}
    </>
  );
}
