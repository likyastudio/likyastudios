import {useRef, useState, type FormEvent} from 'react';
import {ALLERGENS, MENU_LANGS, TAGS, formatPrice, imageUrl, parsePrice, pick, type Category, type FullMenu, type Item, type Localized, type MenuLang} from '../shared/menu-model';
import {api} from './api';
import {dishImages} from './images';
import {ErrorNote, Field, errText} from './PanelApp';

type Props = {menu: FullMenu; reload: () => Promise<void>; toast: (t: string) => void};

const langName = (code: MenuLang) => MENU_LANGS.find((l) => l.code === code)?.name ?? code;
const missing = (text: Localized, langs: MenuLang[]) => langs.filter((l) => !text[l]?.trim());

/** Dish photo: uploaded and saved at once, separately from the rest of the form. */
function PhotoField({item, onChanged}: {item: Item; onChanged: () => Promise<void>}) {
  const input = useRef<HTMLInputElement>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  async function act(fn: () => Promise<unknown>) {
    setBusy(true);
    setError(null);
    try {
      await fn();
      await onChanged();
    } catch (e) {
      setError(errText(e));
    } finally {
      setBusy(false);
    }
  }
  return (
    <fieldset className="p-field" style={{border: 0, padding: 0, margin: 0}}>
      <legend>Fotoğraf</legend>
      <ErrorNote error={error} />
      <div className="p-row">
        {item.photo && <img className="p-photo" src={imageUrl(item.photo, true)} alt="" />}
        <input
          ref={input}
          type="file"
          accept="image/*"
          hidden
          onChange={(e) => {
            const f = e.target.files?.[0];
            e.target.value = '';
            if (f) void act(async () => api('PUT', `items/${item.id}/photo`, await dishImages(f)));
          }}
        />
        <button type="button" className="p-btn is-ghost is-small" disabled={busy} onClick={() => input.current?.click()}>
          {busy ? 'Yükleniyor…' : item.photo ? '📷 Fotoğrafı değiştir' : '📷 Fotoğraf ekle'}
        </button>
        {item.photo && (
          <button type="button" className="p-btn is-ghost is-small" disabled={busy} onClick={() => confirm('Fotoğraf kaldırılsın mı?') && void act(() => api('DELETE', `items/${item.id}/photo`))}>
            Kaldır
          </button>
        )}
      </div>
      <span className="p-hint">Gün ışığında, tabağı ortalayarak çekin. Menüde küçük kare görünür, dokununca büyür. Hemen kaydedilir.</span>
    </fieldset>
  );
}

function ItemForm({
  item,
  categories,
  lang,
  fallback,
  onSave,
  onCancel,
  onDelete,
  onPhoto,
}: {
  item?: Item;
  categories: Category[];
  lang: MenuLang;
  fallback: MenuLang;
  onSave: (data: Record<string, unknown>) => Promise<void>;
  onCancel: () => void;
  onDelete?: () => Promise<void>;
  onPhoto?: () => Promise<void>;
}) {
  const [name, setName] = useState(item?.name[lang] ?? '');
  const [desc, setDesc] = useState(item?.description[lang] ?? '');
  const [priceText, setPriceText] = useState(item?.priceCents != null ? formatPrice(item.priceCents).replace(/\./g, '') : '');
  const [allergens, setAllergens] = useState<string[]>(item?.allergens ?? []);
  const [tags, setTags] = useState<string[]>(item?.tags ?? []);
  const [categoryId, setCategoryId] = useState(item?.categoryId ?? categories[0]?.id ?? '');
  const [hidden, setHidden] = useState(item?.hidden ?? false);
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const toggle = (list: string[], set: (v: string[]) => void, code: string) => set(list.includes(code) ? list.filter((x) => x !== code) : [...list, code]);

  async function submit(e: FormEvent) {
    e.preventDefault();
    const priceCents = parsePrice(priceText);
    if (priceCents === undefined) return setError('Fiyatı rakamla yazın, örneğin 640 ya da 42,50.');
    if (!name.trim() && !item) return setError('Ürün adını yazın.');
    setBusy(true);
    setError(null);
    try {
      await onSave({
        name: {...(item?.name ?? {}), [lang]: name},
        description: {...(item?.description ?? {}), [lang]: desc},
        priceCents,
        allergens,
        tags,
        categoryId,
        hidden,
      });
    } catch (err) {
      setError(errText(err));
      setBusy(false);
    }
  }

  const other = lang !== fallback && item ? pick(item.name, fallback, fallback) : '';
  return (
    <form className="p-edit" onSubmit={submit}>
      <ErrorNote error={error} />
      <div className="p-grid2">
        <Field label={`Ürün adı (${langName(lang)})`} hint={other ? `${langName(fallback)}: ${other}` : undefined}>
          <input value={name} onChange={(e) => setName(e.target.value)} maxLength={120} autoFocus />
        </Field>
        <Field label="Fiyat (₺)" hint="Boş bırakırsanız fiyat görünmez.">
          <input value={priceText} onChange={(e) => setPriceText(e.target.value)} inputMode="decimal" placeholder="640" />
        </Field>
      </div>
      <Field label={`Kısa açıklama (${langName(lang)})`} hint={lang !== fallback && item ? `${langName(fallback)}: ${pick(item.description, fallback, fallback) || '—'}` : 'İçerik, porsiyon ya da pişirme şekli.'}>
        <textarea value={desc} onChange={(e) => setDesc(e.target.value)} maxLength={400} />
      </Field>
      {item && onPhoto ? <PhotoField item={item} onChanged={onPhoto} /> : <p className="p-hint">Fotoğrafı, ürünü kaydettikten sonra “Düzenle”den ekleyebilirsiniz.</p>}
      <fieldset className="p-field" style={{border: 0, padding: 0, margin: 0}}>
        <legend>Alerjenler</legend>
        <div className="p-row">
          {ALLERGENS.map((a) => (
            <label key={a.code} className="p-check">
              <input type="checkbox" checked={allergens.includes(a.code)} onChange={() => toggle(allergens, setAllergens, a.code)} />
              {a.name.tr}
            </label>
          ))}
        </div>
        <span className="p-hint">Alerjen bilgisini mutfağınızla doğrulayın; menüde misafirin dilinde gösterilir.</span>
      </fieldset>
      <fieldset className="p-field" style={{border: 0, padding: 0, margin: 0}}>
        <legend>Etiketler</legend>
        <div className="p-row">
          {TAGS.map((t) => (
            <label key={t.code} className="p-check">
              <input type="checkbox" checked={tags.includes(t.code)} onChange={() => toggle(tags, setTags, t.code)} />
              <span aria-hidden="true">{t.icon}</span> {t.name.tr}
            </label>
          ))}
        </div>
      </fieldset>
      <div className="p-row">
        {categories.length > 1 && (
          <Field label="Kategori">
            <select value={categoryId} onChange={(e) => setCategoryId(e.target.value)}>
              {categories.map((c) => (
                <option key={c.id} value={c.id}>
                  {pick(c.name, fallback, fallback)}
                </option>
              ))}
            </select>
          </Field>
        )}
        <label className="p-toggle">
          <input type="checkbox" checked={hidden} onChange={(e) => setHidden(e.target.checked)} />
          Menüde gizle
        </label>
      </div>
      <div className="p-row">
        <button className="p-btn" disabled={busy}>
          {busy ? 'Kaydediliyor…' : 'Kaydet'}
        </button>
        <button type="button" className="p-btn is-ghost" onClick={onCancel}>
          Vazgeç
        </button>
        {onDelete && (
          <button
            type="button"
            className="p-btn is-danger p-spacer"
            onClick={async () => {
              if (confirm('Bu ürün silinsin mi? Bu işlem geri alınamaz.')) await onDelete();
            }}
          >
            Ürünü sil
          </button>
        )}
      </div>
    </form>
  );
}

function CategoryBlock({
  cat,
  items,
  index,
  count,
  props,
  lang,
  move,
}: {
  cat: Category;
  items: Item[];
  index: number;
  count: number;
  props: Props;
  lang: MenuLang;
  move: (from: number, to: number) => Promise<void>;
}) {
  const {menu, reload, toast} = props;
  const {venue} = menu;
  const fallback = venue.defaultLang;
  const [name, setName] = useState(cat.name[lang] ?? '');
  const [editing, setEditing] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const run = async (fn: () => Promise<unknown>, done?: string) => {
    try {
      await fn();
      await reload();
      setError(null);
      if (done) toast(done);
    } catch (e) {
      setError(errText(e));
    }
  };

  async function saveName() {
    if ((cat.name[lang] ?? '') === name.trim()) return;
    if (!name.trim() && lang === fallback) return setError('Kategori adı boş olamaz.');
    await run(() => api('PATCH', `categories/${cat.id}`, {name: {...cat.name, [lang]: name}}), 'Kategori kaydedildi');
  }

  async function moveItem(i: number, to: number) {
    const ids = items.map((x) => x.id);
    [ids[i], ids[to]] = [ids[to], ids[i]];
    await run(() => api('POST', `venues/${venue.id}/reorder`, {kind: 'items', ids}));
  }

  const catMissing = missing(cat.name, venue.langs);
  return (
    <section className="p-card p-cat" aria-label={pick(cat.name, fallback, fallback)}>
      <ErrorNote error={error} />
      <div className="p-cat__head">
        <input
          className="p-input"
          aria-label={`Kategori adı (${langName(lang)})`}
          value={name}
          placeholder={lang !== fallback ? pick(cat.name, fallback, fallback) : 'Kategori adı'}
          onChange={(e) => setName(e.target.value)}
          onBlur={saveName}
          onKeyDown={(e) => e.key === 'Enter' && (e.target as HTMLInputElement).blur()}
        />
        {catMissing.length > 0 && <span className="p-badge is-warn">Çeviri eksik: {catMissing.map((l) => l.toUpperCase()).join(', ')}</span>}
        <button className="p-btn is-ghost is-small" disabled={index === 0} onClick={() => move(index, index - 1)} aria-label="Kategoriyi yukarı taşı">
          ↑
        </button>
        <button className="p-btn is-ghost is-small" disabled={index === count - 1} onClick={() => move(index, index + 1)} aria-label="Kategoriyi aşağı taşı">
          ↓
        </button>
        <label className="p-toggle">
          <input type="checkbox" checked={cat.hidden} onChange={(e) => run(() => api('PATCH', `categories/${cat.id}`, {hidden: e.target.checked}))} />
          Gizli
        </label>
        <button
          className="p-btn is-danger is-small"
          onClick={() => {
            if (confirm(`“${pick(cat.name, fallback, fallback)}” kategorisi ve içindeki ${items.length} ürün silinsin mi? Bu işlem geri alınamaz.`))
              void run(() => api('DELETE', `categories/${cat.id}`), 'Kategori silindi');
          }}
        >
          Sil
        </button>
      </div>
      {items.length > 0 && (
        <ul className="p-items">
          {items.map((it, i) => {
            const itemMissing = missing(it.name, venue.langs);
            return (
              <li key={it.id} className="p-item">
                <div className="p-item__line">
                  {it.photo && <img className="p-photo is-tiny" src={imageUrl(it.photo, true)} alt="" />}
                  <span className={'p-item__name' + (it.soldOut ? ' is-out' : '')}>
                    {it.name[lang] || <em className="p-muted">{pick(it.name, fallback, fallback)}</em>}
                  </span>
                  {it.hidden && <span className="p-badge">Gizli</span>}
                  {itemMissing.length > 0 && <span className="p-badge is-warn">Çeviri eksik: {itemMissing.map((l) => l.toUpperCase()).join(', ')}</span>}
                  <span className="p-item__price">{it.priceCents != null ? `₺${formatPrice(it.priceCents)}` : '—'}</span>
                  <label className="p-toggle is-out">
                    <input
                      type="checkbox"
                      checked={it.soldOut}
                      onChange={(e) => run(() => api('PATCH', `items/${it.id}`, {soldOut: e.target.checked}), e.target.checked ? 'Bitti olarak işaretlendi, menüden kalktı' : 'Ürün menüde')}
                    />
                    Bitti
                  </label>
                  <button className="p-btn is-ghost is-small" disabled={i === 0} onClick={() => moveItem(i, i - 1)} aria-label="Ürünü yukarı taşı">
                    ↑
                  </button>
                  <button className="p-btn is-ghost is-small" disabled={i === items.length - 1} onClick={() => moveItem(i, i + 1)} aria-label="Ürünü aşağı taşı">
                    ↓
                  </button>
                  <button className="p-btn is-ghost is-small" aria-expanded={editing === it.id} onClick={() => setEditing(editing === it.id ? null : it.id)}>
                    Düzenle
                  </button>
                </div>
                {editing === it.id && (
                  <ItemForm
                    key={it.id + lang}
                    item={it}
                    categories={menu.categories}
                    lang={lang}
                    fallback={fallback}
                    onCancel={() => setEditing(null)}
                    onSave={async (data) => {
                      await api('PATCH', `items/${it.id}`, data);
                      setEditing(null);
                      await reload();
                      toast('Ürün kaydedildi');
                    }}
                    onDelete={async () => {
                      await run(() => api('DELETE', `items/${it.id}`), 'Ürün silindi');
                      setEditing(null);
                    }}
                    onPhoto={async () => {
                      await reload();
                      toast('Fotoğraf güncellendi');
                    }}
                  />
                )}
              </li>
            );
          })}
        </ul>
      )}
      {editing === 'new' ? (
        <ItemForm
          key={'new' + lang}
          categories={[cat]}
          lang={lang}
          fallback={fallback}
          onCancel={() => setEditing(null)}
          onSave={async (data) => {
            await api('POST', `venues/${venue.id}/items`, {...data, categoryId: cat.id});
            setEditing(null);
            await reload();
            toast('Ürün eklendi');
          }}
        />
      ) : (
        <div>
          <button className="p-btn is-ghost is-small" onClick={() => setEditing('new')}>
            + Ürün ekle
          </button>
        </div>
      )}
    </section>
  );
}

export function MenuEditor(props: Props) {
  const {menu, reload, toast} = props;
  const {venue, categories, items} = menu;
  const [lang, setLang] = useState<MenuLang>(venue.defaultLang);
  const [newCat, setNewCat] = useState('');
  const [error, setError] = useState<string | null>(null);
  const editLang = venue.langs.includes(lang) ? lang : venue.defaultLang;

  async function addCategory(e: FormEvent) {
    e.preventDefault();
    if (!newCat.trim()) return;
    try {
      await api('POST', `venues/${venue.id}/categories`, {name: {[venue.defaultLang]: newCat}});
      setNewCat('');
      await reload();
      toast('Kategori eklendi');
    } catch (err) {
      setError(errText(err));
    }
  }

  async function moveCategory(from: number, to: number) {
    const ids = categories.map((c) => c.id);
    [ids[from], ids[to]] = [ids[to], ids[from]];
    try {
      await api('POST', `venues/${venue.id}/reorder`, {kind: 'categories', ids});
      await reload();
    } catch (err) {
      setError(errText(err));
    }
  }

  const soldOut = items.filter((i) => i.soldOut).length;
  const others = venue.langs.filter((l) => l !== venue.defaultLang);
  const missingCount = others.length
    ? [...categories.map((c) => c.name), ...items.flatMap((i) => [i.name, i.description])].filter((t) => t[venue.defaultLang]?.trim()).reduce((n, t) => n + others.filter((l) => !t[l]?.trim()).length, 0)
    : 0;
  const [filling, setFilling] = useState(false);
  async function fillTranslations() {
    setFilling(true);
    setError(null);
    try {
      const r = await api<{filled: number}>('POST', `venues/${venue.id}/fill-translations`, {});
      await reload();
      toast(r.filled ? `${r.filled} çeviri eklendi. Lütfen kontrol edin.` : 'Eksik çeviri yok.');
    } catch (err) {
      setError(errText(err));
    } finally {
      setFilling(false);
    }
  }
  return (
    <>
      <div className="p-card">
        <div className="p-row">
          <h2>Menü</h2>
          <span className="p-badge">{categories.length} kategori</span>
          <span className="p-badge">{items.length} ürün</span>
          {soldOut > 0 && <span className="p-badge is-warn">{soldOut} ürün bitti</span>}
          <span className="p-spacer" />
          <a className="p-btn is-ghost is-small" href={`/m/${venue.slug}`} target="_blank" rel="noopener">
            Menüyü görüntüle ↗
          </a>
        </div>
        {!venue.published && (
          <p className="p-alert is-note">
            Menü henüz yayında değil. Misafirler göremez; siz giriş yaptığınız için önizleyebilirsiniz. Yayına almak için “İşletme bilgileri” bölümünü açın.
          </p>
        )}
        {venue.langs.length > 1 && (
          <div className="p-row" role="group" aria-label="Düzenleme dili">
            <span className="p-muted">Düzenleme dili:</span>
            {venue.langs.map((l) => (
              <button key={l} className="p-btn is-tab is-small" aria-pressed={editLang === l} onClick={() => setLang(l)}>
                {langName(l)}
              </button>
            ))}
          </div>
        )}
        {missingCount > 0 && (
          <div className="p-row">
            <span className="p-badge is-warn">{missingCount} çeviri eksik</span>
            <button className="p-btn is-ghost is-small" disabled={filling} onClick={fillTranslations}>
              {filling ? 'Çevriliyor…' : 'Eksik çevirileri otomatik doldur'}
            </button>
            <span className="p-hint">Yapay zekâ taslağıdır; yayına almadan önce kontrol edin.</span>
          </div>
        )}
        <p className="p-hint">“Bitti” düğmesi ürünü misafir menüsünden hemen kaldırır; tekrar kapatınca geri gelir.</p>
        <ErrorNote error={error} />
      </div>

      {categories.map((c, i) => (
        <CategoryBlock
          key={c.id + editLang}
          cat={c}
          items={items.filter((it) => it.categoryId === c.id)}
          index={i}
          count={categories.length}
          props={props}
          lang={editLang}
          move={moveCategory}
        />
      ))}

      <form className="p-card" onSubmit={addCategory}>
        <h3>Yeni kategori</h3>
        <div className="p-row">
          <input
            className="p-input"
            style={{flex: '1 1 240px'}}
            aria-label={`Kategori adı (${langName(venue.defaultLang)})`}
            placeholder="Örneğin: Soğuk mezeler"
            value={newCat}
            onChange={(e) => setNewCat(e.target.value)}
            maxLength={80}
          />
          <button className="p-btn">Kategori ekle</button>
        </div>
      </form>
    </>
  );
}
