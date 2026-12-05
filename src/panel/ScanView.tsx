import {useEffect, useRef, useState} from 'react';
import {MENU_LANGS, formatPrice, isLang, parsePrice, type FullMenu, type Localized, type MenuLang} from '../shared/menu-model';
import {api} from './api';
import {ErrorNote, errText} from './PanelApp';
import {parseMenuText} from './textImport';

type Quota = {scan: number; translate: number; unlimited: boolean; budgetLeft?: number};
type DraftItem = {name: string; description: string; price: string; keep: boolean};
type DraftCat = {name: string; items: DraftItem[]};

const MAX_PHOTOS = 4;
const MAX_SIDE = 1600;

/**
 * Finds how far a photographed page is tilted (projection-profile method): text lines give the
 * sharpest row-by-row profile of dark pixels when they are level. Returns degrees to rotate
 * clockwise. In tests, straightening turned a photo with mismatched prices into a perfect read.
 */
function findTilt(bmp: ImageBitmap): number {
  const s = Math.min(1, 700 / Math.max(bmp.width, bmp.height));
  const w = Math.round(bmp.width * s);
  const h = Math.round(bmp.height * s);
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  const ctx = c.getContext('2d', {willReadFrequently: true})!;
  ctx.drawImage(bmp, 0, 0, w, h);
  const data = ctx.getImageData(0, 0, w, h).data;
  let sum = 0;
  for (let i = 0; i < data.length; i += 4) sum += data[i] * 0.3 + data[i + 1] * 0.59 + data[i + 2] * 0.11;
  const threshold = Math.min(110, sum / (w * h) - 40);
  // Only a centred circle is measured: a circle looks the same at every angle, so the photo's
  // own straight edges (and a dark table around the page) cannot bias the result towards 0°.
  const r2 = (0.45 * Math.min(w, h)) ** 2;
  const xs: number[] = [];
  const ys: number[] = [];
  for (let y = 0; y < h; y++)
    for (let x = 0; x < w; x += 2) {
      const dx = x - w / 2;
      const dy = y - h / 2;
      if (dx * dx + dy * dy > r2) continue;
      const i = (y * w + x) * 4;
      if (data[i] * 0.3 + data[i + 1] * 0.59 + data[i + 2] * 0.11 < threshold) {
        xs.push(dx);
        ys.push(dy);
      }
    }
  if (xs.length < 500) return 0;
  const size = Math.ceil(Math.hypot(w, h)) + 2;
  const score = (deg: number) => {
    const a = (deg * Math.PI) / 180;
    const sin = Math.sin(a);
    const cos = Math.cos(a);
    const rows = new Float64Array(size);
    for (let k = 0; k < xs.length; k++) rows[Math.round(xs[k] * sin + ys[k] * cos + size / 2)]++;
    let total = 0;
    for (let r = 1; r < size; r++) total += (rows[r] - rows[r - 1]) ** 2;
    return total;
  };
  let best = 0;
  let bestScore = score(0);
  const flat = bestScore;
  for (let deg = -8; deg <= 8; deg += 0.25) {
    const sc = score(deg);
    if (sc > bestScore) [best, bestScore] = [deg, sc];
  }
  // Only straighten when it clearly helps.
  return Math.abs(best) >= 0.5 && bestScore > flat * 1.05 ? best : 0;
}

/** Straightens and shrinks a photo in the browser (small, fast uploads); EXIF rotation is applied. */
async function toJpeg(file: File): Promise<string> {
  const bmp = await createImageBitmap(file, {imageOrientation: 'from-image'});
  const tilt = findTilt(bmp);
  const scale = Math.min(1, MAX_SIDE / Math.max(bmp.width, bmp.height));
  const w = bmp.width * scale;
  const h = bmp.height * scale;
  const a = (tilt * Math.PI) / 180;
  const canvas = document.createElement('canvas');
  canvas.width = Math.round(Math.abs(w * Math.cos(a)) + Math.abs(h * Math.sin(a)));
  canvas.height = Math.round(Math.abs(w * Math.sin(a)) + Math.abs(h * Math.cos(a)));
  const ctx = canvas.getContext('2d')!;
  ctx.fillStyle = '#ffffff';
  ctx.fillRect(0, 0, canvas.width, canvas.height);
  ctx.translate(canvas.width / 2, canvas.height / 2);
  ctx.rotate(a);
  ctx.drawImage(bmp, -w / 2, -h / 2, w, h);
  bmp.close();
  return canvas.toDataURL('image/jpeg', 0.82);
}

/** Renders PDF pages to JPEG images in the browser (digital menus arrive as PDF from designers). */
async function pdfToJpegs(file: File, maxPages: number): Promise<{images: string[]; pages: number}> {
  const [pdfjs, worker] = await Promise.all([import('pdfjs-dist'), import('pdfjs-dist/build/pdf.worker.min.mjs?url')]);
  pdfjs.GlobalWorkerOptions.workerSrc = worker.default;
  const task = pdfjs.getDocument({data: new Uint8Array(await file.arrayBuffer())});
  const doc = await task.promise;
  const images: string[] = [];
  try {
    for (let n = 1; n <= Math.min(doc.numPages, maxPages); n++) {
      const page = await doc.getPage(n);
      const base = page.getViewport({scale: 1});
      const viewport = page.getViewport({scale: MAX_SIDE / Math.max(base.width, base.height)});
      const canvas = document.createElement('canvas');
      canvas.width = Math.round(viewport.width);
      canvas.height = Math.round(viewport.height);
      await page.render({canvas, viewport, background: '#ffffff'}).promise;
      images.push(canvas.toDataURL('image/jpeg', 0.85));
    }
    return {images, pages: doc.numPages};
  } finally {
    void task.destroy();
  }
}

const TEXT_EXAMPLE = `ÇORBALAR
Mercimek Çorbası 120
Ezogelin 120

ANA YEMEKLER
Adana Kebap 380
közlenmiş biber ve domatesle
Tavuk Şiş 320`;

const langName = (code: MenuLang) => MENU_LANGS.find((l) => l.code === code)?.name ?? code;

export function ScanView({menu, onImported}: {menu: FullMenu; onImported: (msg: string) => Promise<void>}) {
  const {venue} = menu;
  const [quota, setQuota] = useState<Quota | null>(null);
  const [photos, setPhotos] = useState<string[]>([]);
  const [draft, setDraft] = useState<DraftCat[] | null>(null);
  const [textLang, setTextLang] = useState<MenuLang>(venue.defaultLang);
  const [mode, setMode] = useState<'append' | 'replace'>('append');
  const [translate, setTranslate] = useState(venue.langs.length > 1);
  const [busy, setBusy] = useState<string | null>(null);
  const [source, setSource] = useState<'scan' | 'text'>('scan');
  const [pasted, setPasted] = useState('');
  const [error, setError] = useState<string | null>(null);
  const camera = useRef<HTMLInputElement>(null);
  const gallery = useRef<HTMLInputElement>(null);

  const loadQuota = () => api<Quota>('GET', `venues/${venue.id}/ai`).then(setQuota).catch(() => undefined);
  useEffect(() => {
    void loadQuota();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [venue.id]);

  async function addFiles(list: FileList | null) {
    if (!list?.length) return;
    setError(null);
    try {
      let room = MAX_PHOTOS - photos.length;
      const urls: string[] = [];
      for (const file of [...list]) {
        if (room <= 0) {
          setError(`Bir seferde en fazla ${MAX_PHOTOS} sayfa okunur. Kalanları bu okuma bittikten sonra ekleyin.`);
          break;
        }
        if (file.type === 'application/pdf' || /\.pdf$/i.test(file.name)) {
          setBusy('PDF sayfaları hazırlanıyor…');
          const {images, pages} = await pdfToJpegs(file, room);
          if (pages > images.length) setError(`PDF’in ilk ${images.length} sayfası alındı (toplam ${pages}). Kalan sayfaları bu okuma bittikten sonra ekleyin.`);
          urls.push(...images);
          room -= images.length;
        } else {
          urls.push(await toJpeg(file));
          room--;
        }
      }
      setPhotos((p) => [...p, ...urls]);
    } catch {
      setError('Dosya açılamadı. Fotoğraf için JPEG/PNG, belge için PDF kullanın (iPhone’da Ayarlar › Kamera › Biçimler › “En Uyumlu”).');
    } finally {
      setBusy(null);
    }
  }

  async function read() {
    setBusy(`Menü okunuyor… Fotoğraf başına yaklaşık 20–40 saniye sürer.`);
    setError(null);
    try {
      const r = await api<{language: string; categories: {name: string; items: {name: string; description: string; priceCents: number | null; priceText: string}[]}[]}>(
        'POST',
        `venues/${venue.id}/scan`,
        {images: photos},
      );
      const detected = isLang(r.language) && venue.langs.includes(r.language) ? r.language : venue.defaultLang;
      setTextLang(detected);
      setDraft(
        r.categories.map((c) => ({
          name: c.name,
          items: c.items.map((i) => ({name: i.name, description: i.description, price: i.priceCents !== null ? formatPrice(i.priceCents).replace(/\./g, '') : i.priceText, keep: true})),
        })),
      );
      setMode(menu.items.length ? 'append' : 'replace');
      setSource('scan');
    } catch (e) {
      setError(errText(e));
    } finally {
      setBusy(null);
      void loadQuota();
    }
  }

  /** Free and exact: no AI, the text is split into categories, items and prices by simple rules. */
  function readText() {
    setError(null);
    const cats = parseMenuText(pasted);
    if (!cats.length) return setError('Metinden ürün çıkarılamadı. Her ürünü ayrı satıra, fiyatı satır sonuna yazın (örnekteki gibi).');
    setTextLang(venue.defaultLang);
    setDraft(cats.map((c) => ({name: c.name, items: c.items.map((i) => ({...i, keep: true}))})));
    setMode(menu.items.length ? 'append' : 'replace');
    setSource('text');
  }

  const editCat = (ci: number, patch: Partial<DraftCat>) => setDraft((d) => d!.map((c, i) => (i === ci ? {...c, ...patch} : c)));
  const editItem = (ci: number, ii: number, patch: Partial<DraftItem>) =>
    setDraft((d) => d!.map((c, i) => (i === ci ? {...c, items: c.items.map((it, j) => (j === ii ? {...it, ...patch} : it))} : c)));

  const kept = draft?.flatMap((c) => c.items.filter((i) => i.keep && i.name.trim())) ?? [];
  const badPrices = kept.filter((i) => parsePrice(i.price) === undefined);

  async function importDraft() {
    if (!draft) return;
    if (badPrices.length) return setError(`Fiyatı okunamayan ${badPrices.length} ürün var (kırmızı kutular). Rakamla düzeltin ya da boş bırakın.`);
    if (mode === 'replace' && menu.items.length && !confirm(`Mevcut menüdeki ${menu.items.length} ürün silinip yerine bu ${kept.length} ürün konacak. Devam edilsin mi?`)) return;
    setError(null);
    const cats = draft.map((c) => ({name: c.name.trim(), items: c.items.filter((i) => i.keep && i.name.trim())})).filter((c) => c.name && c.items.length);

    // Every text once, translated together in one request per language.
    const texts: string[] = [];
    const at = (t: string) => {
      if (!t.trim()) return -1;
      const k = texts.indexOf(t.trim());
      return k >= 0 ? k : texts.push(t.trim()) - 1;
    };
    const plan = cats.map((c) => ({c: at(c.name), items: c.items.map((i) => ({n: at(i.name), d: at(i.description)}))}));
    let tr: Partial<Record<MenuLang, string[]>> = {};
    const others = venue.langs.filter((l) => l !== textLang);
    if (translate && others.length) {
      setBusy(`Çeviri taslağı hazırlanıyor (${others.map(langName).join(', ')})…`);
      try {
        tr = (await api<{translations: Partial<Record<MenuLang, string[]>>}>('POST', `venues/${venue.id}/translate`, {texts, from: textLang})).translations;
      } catch (e) {
        setBusy(null);
        if (!confirm(`${errText(e)}\n\nÇeviri olmadan aktarılsın mı? Çevirileri sonra “Eksik çevirileri doldur” ile ekleyebilirsiniz.`)) return;
      }
    }
    const loc = (k: number): Localized => {
      if (k < 0) return {};
      const out: Localized = {[textLang]: texts[k]};
      for (const l of others) if (tr[l]?.[k]) out[l] = tr[l]![k];
      return out;
    };
    setBusy('Menüye aktarılıyor…');
    try {
      const body = {
        mode,
        categories: cats.map((c, ci) => ({
          name: loc(plan[ci].c),
          items: c.items.map((i, ii) => ({name: loc(plan[ci].items[ii].n), description: loc(plan[ci].items[ii].d), priceCents: parsePrice(i.price) ?? null})),
        })),
      };
      const r = await api<{imported: number}>('POST', `venues/${venue.id}/import`, body);
      setDraft(null);
      setPhotos([]);
      if (source === 'text') setPasted('');
      await onImported(`${r.imported} ürün aktarıldı. Fiyatları, çevirileri ve alerjenleri kontrol edin.`);
    } catch (e) {
      setError(errText(e));
    } finally {
      setBusy(null);
      void loadQuota();
    }
  }

  const noScansLeft = quota && !quota.unlimited && quota.scan <= 0;
  return (
    <>
      <section className="p-card">
        <h2>Kağıt menüden aktar</h2>
        <p className="p-muted">
          Basılı menünüzün fotoğrafını çekin ya da PDF’ini yükleyin; yapay zekâ kategorileri, ürünleri, açıklamaları ve fiyatları okur. Menünüz Excel, Word ya da WhatsApp’ta yazılıysa aşağıya yapıştırın. Sonucu kontrol edip düzeltirsiniz, onayladığınızda menünüze eklenir.
        </p>
        {quota && (
          <p className="p-hint">
            {quota.unlimited
              ? `Yönetici: işletme sınırı yok. Bugün kalan ortak ücretsiz kota ≈ ${Math.floor((quota.budgetLeft ?? 0) / 200)} fotoğraf.`
              : `Bugün kalan: ${quota.scan} okuma, ${quota.translate} otomatik çeviri. Haklar her gece yenilenir.`}
          </p>
        )}
        <ul className="p-hint" style={{margin: 0, paddingInlineStart: 18}}>
          <li>Sayfayı düz tutun, gün ışığında ve parlamasız çekin; her fotoğrafta bir sayfa.</li>
          <li>En fazla {MAX_PHOTOS} sayfa (fotoğraf ya da PDF sayfası) birlikte okunur. Dosyalar saklanmaz.</li>
          <li>Alerjenler okunmaz; aktardıktan sonra mutfağınızla kontrol edip işaretleyin.</li>
        </ul>
        <ErrorNote error={error} />
        {!draft && (
          <>
            {photos.length > 0 && (
              <div className="p-row">
                {photos.map((p, i) => (
                  <figure key={i} style={{margin: 0, position: 'relative'}}>
                    <img src={p} alt={`Menü fotoğrafı ${i + 1}`} style={{width: 96, height: 128, objectFit: 'cover', borderRadius: 8, border: '1px solid var(--color-rule)'}} />
                    <button className="p-btn is-ghost is-small" style={{position: 'absolute', top: 4, right: 4, minHeight: 28, padding: '0 8px'}} onClick={() => setPhotos(photos.filter((_, j) => j !== i))} aria-label={`Fotoğraf ${i + 1}’i kaldır`}>
                      ✕
                    </button>
                  </figure>
                ))}
              </div>
            )}
            <div className="p-row">
              <input ref={camera} type="file" accept="image/*" capture="environment" hidden onChange={(e) => (addFiles(e.target.files), (e.target.value = ''))} />
              <input ref={gallery} type="file" accept="image/jpeg,image/png,image/webp,image/*,application/pdf,.pdf" multiple hidden onChange={(e) => (addFiles(e.target.files), (e.target.value = ''))} />
              <button className="p-btn is-ghost" disabled={!!busy || photos.length >= MAX_PHOTOS} onClick={() => camera.current?.click()}>
                📷 Fotoğraf çek
              </button>
              <button className="p-btn is-ghost" disabled={!!busy || photos.length >= MAX_PHOTOS} onClick={() => gallery.current?.click()}>
                🖼️ Galeriden / PDF seç
              </button>
              <button className="p-btn" disabled={!!busy || !photos.length || !!noScansLeft} onClick={read}>
                Menüyü oku
              </button>
            </div>
          </>
        )}
        {busy && (
          <p className="p-alert is-note" role="status" aria-live="polite">
            {busy}
          </p>
        )}
      </section>

      {!draft && (
        <section className="p-card">
          <h2>Metinden ya da Excel’den yapıştır</h2>
          <p className="p-muted">
            Ücretsiz ve sınırsız: yapay zekâ kullanılmaz, okuma hakkınızdan düşmez. Excel’de sütunları (Kategori, Ürün, Fiyat, Açıklama) seçip kopyalayın ya da her ürünü ayrı satıra, fiyatı satır sonuna yazın. Büyük harfli ya da “:” ile biten satırlar kategori olur.
          </p>
          <label className="p-field">
            Menü metni
            <textarea className="p-input" rows={9} value={pasted} placeholder={TEXT_EXAMPLE} onChange={(e) => setPasted(e.target.value)} style={{fontFamily: 'inherit', resize: 'vertical'}} />
          </label>
          <div className="p-row">
            <button className="p-btn" disabled={!!busy || !pasted.trim()} onClick={readText}>
              Metni dönüştür
            </button>
          </div>
        </section>
      )}

      {draft && (
        <>
          <section className="p-card">
            <div className="p-row">
              <h2>Okunan menü</h2>
              <span className="p-badge">{kept.length} ürün seçili</span>
              {badPrices.length > 0 && <span className="p-badge is-warn">{badPrices.length} fiyat kontrol edilmeli</span>}
            </div>
            <p className="p-muted">
              {source === 'scan'
                ? 'Yapay zekâ hata yapabilir. Her satırı basılı menüyle karşılaştırın; istemediğiniz satırların işaretini kaldırın.'
                : 'Metin kurallarla bölündü. Kategori ve fiyatların doğru yere düştüğünü kontrol edin; istemediğiniz satırların işaretini kaldırın.'}
            </p>
            {venue.langs.length > 1 && (
              <label className="p-field" style={{maxWidth: 280}}>
                Menünün yazıldığı dil
                <select value={textLang} onChange={(e) => setTextLang(e.target.value as MenuLang)}>
                  {venue.langs.map((l) => (
                    <option key={l} value={l}>
                      {langName(l)}
                    </option>
                  ))}
                </select>
              </label>
            )}
          </section>
          {draft.map((c, ci) => (
            <section key={ci} className="p-card p-cat">
              <div className="p-cat__head">
                <input className="p-input" aria-label="Kategori adı" value={c.name} onChange={(e) => editCat(ci, {name: e.target.value})} />
                <span className="p-badge">{c.items.length} satır</span>
              </div>
              <ul className="p-items">
                {c.items.map((it, ii) => {
                  const bad = it.keep && parsePrice(it.price) === undefined;
                  return (
                    <li key={ii} className="p-item" style={it.keep ? undefined : {opacity: 0.55}}>
                      <div className="p-item__line">
                        <label className="p-check" title="Bu satırı aktar">
                          <input type="checkbox" checked={it.keep} onChange={(e) => editItem(ci, ii, {keep: e.target.checked})} aria-label={`${it.name} aktarılsın`} />
                        </label>
                        <input className="p-input" style={{flex: '2 1 180px', minHeight: 38}} aria-label="Ürün adı" value={it.name} onChange={(e) => editItem(ci, ii, {name: e.target.value})} />
                        <input
                          className="p-input"
                          style={{flex: '0 0 110px', minHeight: 38, borderColor: bad ? 'var(--color-error)' : undefined}}
                          aria-label="Fiyat (₺)"
                          aria-invalid={bad}
                          inputMode="decimal"
                          placeholder="₺ —"
                          value={it.price}
                          onChange={(e) => editItem(ci, ii, {price: e.target.value})}
                        />
                      </div>
                      <input
                        className="p-input"
                        style={{minHeight: 36, fontSize: 'var(--text-sm)'}}
                        aria-label="Açıklama"
                        placeholder="Açıklama (isteğe bağlı)"
                        value={it.description}
                        onChange={(e) => editItem(ci, ii, {description: e.target.value})}
                      />
                    </li>
                  );
                })}
              </ul>
            </section>
          ))}
          <section className="p-card">
            <h2>Aktarma</h2>
            {menu.items.length > 0 ? (
              <div className="p-row" role="radiogroup" aria-label="Aktarma şekli">
                <label className="p-check">
                  <input type="radio" name="mode" checked={mode === 'append'} onChange={() => setMode('append')} /> Mevcut menüye ekle
                </label>
                <label className="p-check">
                  <input type="radio" name="mode" checked={mode === 'replace'} onChange={() => setMode('replace')} /> Menüyü tamamen bununla değiştir ({menu.items.length} ürün silinir)
                </label>
              </div>
            ) : (
              <p className="p-muted">Menünüz şu an boş; okunan ürünler menünüz olacak.</p>
            )}
            {venue.langs.length > 1 && (
              <label className="p-toggle">
                <input type="checkbox" checked={translate} onChange={(e) => setTranslate(e.target.checked)} />
                {venue.langs
                  .filter((l) => l !== textLang)
                  .map(langName)
                  .join(', ')}{' '}
                çeviri taslağı ekle
              </label>
            )}
            <p className="p-hint">Menü yayındaysa aktardığınız ürünler hemen görünür. Önce kontrol etmek isterseniz menüyü “İşletme bilgileri”nden yayından kaldırabilirsiniz.</p>
            <div className="p-row">
              <button className="p-btn" disabled={!!busy || !kept.length} onClick={importDraft}>
                {kept.length} ürünü menüye aktar
              </button>
              <button
                className="p-btn is-ghost"
                disabled={!!busy}
                onClick={() => {
                  if (confirm(source === 'scan' ? 'Okunan menü silinsin mi? Bu okuma hakkınızdan düşmüştü.' : 'Dönüştürülen menü kapatılsın mı? Yapıştırdığınız metin kutuda kalır.')) setDraft(null);
                }}
              >
                Vazgeç
              </button>
            </div>
          </section>
        </>
      )}
    </>
  );
}
