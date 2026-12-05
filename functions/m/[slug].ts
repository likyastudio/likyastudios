// Guest menu at likya.studio/m/<slug>: plain server-rendered HTML, no JavaScript, fast on any phone.
import {
  ALLERGENS,
  GUEST_UI,
  MENU_LANGS,
  TAGS,
  formatPrice,
  THEMES,
  imageUrl,
  isLang,
  isTheme,
  pick,
  type FullMenu,
  type MenuLang,
  type ThemeId,
} from '../../src/shared/menu-model';
import {canEditVenue, currentUser} from '../_lib/auth';
import {loadMenu, venueBy} from '../_lib/db';
import type {Env} from '../_lib/env';
import {SECURITY_HEADERS, escapeHtml as e} from '../_lib/http';

function chooseLang(req: Request, langs: MenuLang[], fallback: MenuLang): MenuLang {
  const asked = new URL(req.url).searchParams.get('lang');
  if (isLang(asked) && langs.includes(asked)) return asked;
  const header = req.headers.get('accept-language') ?? '';
  for (const part of header.split(',')) {
    const code = part.trim().slice(0, 2).toLowerCase();
    if (isLang(code) && langs.includes(code)) return code;
  }
  return fallback;
}

const CSS = `
:root{--paper:#faf6ee;--card:#fffdf8;--ink:#2a1f14;--ink2:#5a4a3a;--muted:#6f6152;--rule:rgba(42,31,20,.13);--accent:#a8481c;--soft:#f1e9da}
*{box-sizing:border-box}html{-webkit-text-size-adjust:100%;scroll-padding-top:64px}
body{margin:0;background:var(--paper);color:var(--ink);font:16px/1.5 var(--body)}
h1,h2,h3{font-family:var(--head)}
a{color:inherit}
.wrap{max-width:680px;margin:0 auto;padding:0 16px}
.top{padding-top:20px;padding-bottom:8px}
.top h1{margin:0;font-size:1.75rem;line-height:1.15;letter-spacing:-.02em;overflow-wrap:anywhere}
.cover{max-width:680px;margin:0 auto}
.cover img{display:block;width:100%;height:190px;object-fit:cover}
@media(min-width:681px){.cover img{border-radius:0 0 var(--radius) var(--radius)}}
.langs{display:flex;gap:6px;flex-wrap:wrap;margin-top:12px}
.langs a{display:inline-flex;align-items:center;min-height:36px;padding:0 12px;border-radius:999px;border:1px solid var(--rule);background:var(--card);text-decoration:none;font-size:.875rem}
.langs a[aria-current]{background:var(--brand);color:var(--on-brand);border-color:var(--brand)}
.brand{display:flex;align-items:center;gap:14px}
.logo{width:64px;height:64px;object-fit:contain;border-radius:14px;background:var(--card);border:1px solid var(--rule);flex:none}
.cats{position:sticky;top:0;z-index:2;background:var(--paper);border-bottom:1px solid var(--rule)}
.cats .wrap{display:flex;gap:6px;overflow-x:auto;padding-block:10px;scrollbar-width:none}
.cats a:hover{box-shadow:inset 0 -2px 0 var(--brand)}
.cats a{flex:none;min-height:36px;display:inline-flex;align-items:center;padding:0 14px;border-radius:999px;background:var(--soft);text-decoration:none;font-size:.875rem;font-weight:600;white-space:nowrap}
.note{margin:16px 0 0;padding:12px 14px;border-radius:12px;background:var(--soft);color:var(--ink2)}
section{padding-top:24px}
h2{font-size:1.25rem;margin:0 0 8px}
ul.items{list-style:none;margin:0;padding:0;background:var(--card);border:1px solid var(--rule);border-radius:var(--radius)}
.item{padding:14px 16px;border-top:1px solid var(--rule)}
.item:first-child{border-top:0}
.item.has-photo{display:grid;grid-template-columns:minmax(0,1fr) 88px;gap:0 14px;align-items:start}
.thumb{grid-column:2;grid-row:1/span 3;display:block;width:88px;height:88px;border-radius:12px;overflow:hidden;background:var(--soft)}
.thumb img{width:100%;height:100%;object-fit:cover;display:block}
.row{display:flex;justify-content:space-between;gap:12px;align-items:baseline}
h3{margin:0;font-size:1rem;font-weight:650;overflow-wrap:anywhere;hyphens:auto}
.price{font-weight:650;white-space:nowrap;font-variant-numeric:tabular-nums}
.desc{margin:4px 0 0;color:var(--ink2);font-size:.9375rem}
.meta{margin:6px 0 0;display:flex;flex-wrap:wrap;gap:6px;font-size:.8125rem;color:var(--muted)}
.tag{padding:1px 8px;border-radius:999px;background:var(--soft);color:var(--ink2)}
.allergen{color:var(--accent)}
footer{margin:32px auto 0;padding-top:24px;padding-bottom:40px;border-top:1px solid var(--rule);display:grid;gap:12px;font-size:.9375rem}
.wifi{padding:12px 14px;border-radius:12px;background:var(--card);border:1px solid var(--rule)}
.wifi b{display:block}
.actions{display:flex;flex-wrap:wrap;gap:8px}
.actions a{display:inline-flex;align-items:center;min-height:44px;padding:0 16px;border-radius:999px;background:var(--brand);color:var(--on-brand);text-decoration:none;font-weight:600;font-size:.9375rem}
.actions a.alt{background:var(--card);color:var(--ink);border:1px solid var(--rule)}
.small{color:var(--muted);font-size:.8125rem}
.preview{background:#ffe08a;color:#2a1f14;text-align:center;padding:8px 16px;font-size:.875rem;font-weight:600}
.empty{padding:40px 0;color:var(--muted)}
[dir=rtl] .row{flex-direction:row-reverse}
.top{border-top:4px solid var(--brand)}
/* layout: every dish in its own card */
.l-cards ul.items{background:none;border:0;display:grid;gap:10px}
.l-cards .item,.l-cards .item:first-child{background:var(--card);border:1px solid var(--rule);border-radius:var(--radius);box-shadow:0 1px 2px rgba(0,0,0,.05)}
.l-cards .item.has-photo{grid-template-columns:minmax(0,1fr) 104px}
.l-cards .thumb{width:104px;height:104px}
/* layout: two-column photo grid */
.l-grid ul.items{background:none;border:0;display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:12px}
@media(max-width:340px){.l-grid ul.items{grid-template-columns:1fr}}
.l-grid .item,.l-grid .item:first-child,.l-grid .item.has-photo{display:flex;flex-direction:column;background:var(--card);border:1px solid var(--rule);border-radius:var(--radius);padding:10px 12px 12px;overflow:hidden}
.l-grid .thumb{order:-1;width:calc(100% + 24px);height:auto;aspect-ratio:4/3;margin:-10px -12px 10px;border-radius:0}
.l-grid .row,[dir=rtl] .l-grid .row{flex-direction:column;align-items:flex-start;gap:2px}
.l-grid .desc{font-size:.875rem}
`;

const SERIF = 'Georgia,"Times New Roman","Noto Serif",serif';
const SANS = 'system-ui,-apple-system,"Segoe UI",Roboto,"Noto Sans",sans-serif';
const CONDENSED = '"Bahnschrift SemiCondensed","Roboto Condensed","Arial Narrow","Helvetica Neue",system-ui,sans-serif';

/**
 * Theme = colours (text pairs checked for at least 4.5:1 contrast), fonts already on the phone
 * (no web-font download on slow roaming data) and one or two signature details.
 * Palettes follow research on Turkish venue branding (Dec 2026 notes).
 */
const THEME_STYLE: Record<ThemeId, {vars: string; brand: string; css?: string}> = {
  klasik: {
    vars: `--paper:#faf6ee;--card:#fffdf8;--ink:#2a1f14;--ink2:#5a4a3a;--muted:#6f6152;--rule:rgba(42,31,20,.13);--accent:#a8481c;--soft:#f1e9da;--head:${SANS};--body:${SANS};--radius:16px`,
    brand: '#2a1f14',
  },
  ege: {
    vars: `--paper:#f7f9fb;--card:#ffffff;--ink:#0b2a4a;--ink2:#33506b;--muted:#4a5b6e;--rule:rgba(11,42,74,.12);--accent:#1f5fa8;--soft:#e6eef5;--head:${SERIF};--body:${SANS};--radius:18px`,
    brand: '#0b2a4a',
    css: `body::before{content:"";display:block;height:10px;background:repeating-linear-gradient(90deg,var(--brand) 0 16px,#fff 16px 32px)}
.top{border-top:0}.cover img{height:230px}
h2{display:flex;align-items:center;gap:10px}h2::after{content:"";flex:1;height:1px;background:var(--rule)}`,
  },
  meyhane: {
    vars: `--paper:#f4eee2;--card:#fbf7ee;--ink:#1f2a44;--ink2:#3d4760;--muted:#5b6372;--rule:rgba(31,42,68,.18);--accent:#9e2b25;--soft:#e9e1d0;--head:${SERIF};--body:${SERIF};--radius:4px`,
    brand: '#1f2a44',
    css: `.top{border-top:0;text-align:center}.brand{justify-content:center;flex-direction:column}.langs{justify-content:center}
h2{text-align:center;font-variant:small-caps;letter-spacing:.06em;font-size:1.35rem;border-top:3px double var(--rule);border-bottom:3px double var(--rule);padding:6px 0;margin-bottom:12px}
ul.items{border:0;background:none}.item{border-top:0;padding:10px 4px}
.row{gap:6px}.row h3{order:0;font-weight:700}.row::before{content:"";order:1;flex:1 1 24px;min-width:24px;border-bottom:2px dotted var(--muted);transform:translateY(-5px);opacity:.6}.row .price{order:2}
.desc{font-style:italic}`,
  },
  ocak: {
    vars: `--paper:#1e1a17;--card:#27221e;--ink:#f3e6cf;--ink2:#d8c9ae;--muted:#b8a88f;--rule:rgba(243,230,207,.14);--accent:#f08a54;--soft:#342d27;--head:${CONDENSED};--body:${SANS};--radius:6px`,
    brand: '#e0662b',
    css: `.top{border-top:6px solid var(--brand)}
h1,h2{text-transform:uppercase;letter-spacing:.04em}h2{font-size:1.4rem;border-bottom:3px solid var(--brand);padding-bottom:4px;margin-bottom:12px}
.price{color:var(--accent);font-size:1.05rem}.tag{background:var(--soft);color:var(--ink2)}
.cats a{background:var(--soft);color:var(--ink)}`,
  },
  kahvalti: {
    vars: `--paper:#fff6e0;--card:#fffdf6;--ink:#3a2a1e;--ink2:#5a4636;--muted:#6b5a4a;--rule:rgba(58,42,30,.12);--accent:#c8371e;--soft:#fbe7b5;--head:${SANS};--body:${SANS};--radius:16px`,
    brand: '#c8371e',
    css: `body{background-image:repeating-linear-gradient(0deg,rgba(200,55,30,.035) 0 14px,transparent 14px 28px),repeating-linear-gradient(90deg,rgba(200,55,30,.035) 0 14px,transparent 14px 28px)}
.top{border-top:0}h1{font-weight:800}h2{font-weight:800;color:var(--accent)}.cats a{background:#f9dc8c}`,
  },
  atolye: {
    vars: `--paper:#f6f5f3;--card:#f6f5f3;--ink:#1c1b19;--ink2:#3f3d39;--muted:#6f6f6f;--rule:rgba(28,27,25,.16);--accent:#c2410c;--soft:#e9e7e3;--head:${SANS};--body:${SANS};--radius:0px`,
    brand: '#1c1b19',
    css: `.top{border-top:0;border-bottom:1px solid var(--rule)}h1{font-weight:500;letter-spacing:-.03em}
h2{font-weight:500;font-size:.8125rem;text-transform:uppercase;letter-spacing:.14em;color:var(--muted)}
ul.items{border-left:0;border-right:0}.item{padding:14px 0}h3{font-weight:600}.price{font-weight:500}
.tag{font-family:ui-monospace,"SFMono-Regular",Consolas,monospace;font-size:.75rem;border:1px solid var(--rule);background:none}
.cats a{border-radius:0;background:none;border:1px solid var(--rule)}.langs a{border-radius:0}.actions a{border-radius:0}`,
  },
  gece: {
    vars: `--paper:#121212;--card:#1b1916;--ink:#ede6d8;--ink2:#cfc6b4;--muted:#9c958a;--rule:rgba(201,162,74,.28);--accent:#c9a24a;--soft:#25221d;--head:${SERIF};--body:${SANS};--radius:2px`,
    brand: '#c9a24a',
    css: `.top{border-top:0;text-align:center}.brand{justify-content:center;flex-direction:column}.langs{justify-content:center}
h1{font-weight:400;letter-spacing:.08em;text-transform:uppercase}
h2{text-align:center;font-weight:400;font-style:italic;color:var(--accent);display:flex;align-items:center;gap:12px}h2::before,h2::after{content:"";flex:1;height:1px;background:var(--rule)}
ul.items{border-color:var(--rule)}h3{font-weight:500;font-style:italic;font-size:1.0625rem}.price{color:var(--accent);font-weight:500}
.desc{color:var(--muted)}.cats a{background:none;border:1px solid var(--rule);color:var(--ink)}`,
  },
  vitrin: {
    vars: `--paper:#f5f2ee;--card:#ffffff;--ink:#1f1b16;--ink2:#4a433a;--muted:#6b6258;--rule:rgba(31,27,22,.1);--accent:#b8401f;--soft:#ece6de;--head:${SANS};--body:${SANS};--radius:14px`,
    brand: '#1f1b16',
    css: `.top{border-top:0}h1{font-weight:800}h2{font-weight:800}.price{color:var(--accent)}`,
  },
};

const luminance = (hex: string) => {
  const lin = (i: number) => {
    const c = parseInt(hex.slice(i, i + 2), 16) / 255;
    return c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
  };
  return 0.2126 * lin(1) + 0.7152 * lin(3) + 0.0722 * lin(5);
};

/** Dark or light text, whichever contrasts more with the brand colour (WCAG formula). */
function onColour(hex: string) {
  const l = luminance(hex);
  const dark = (l + 0.05) / (luminance('#1c1712') + 0.05);
  const light = (luminance('#fffdf8') + 0.05) / (l + 0.05);
  return dark >= light ? '#1c1712' : '#fffdf8';
}

function page(lang: MenuLang, title: string, body: string, opts: {noindex?: boolean; description?: string; accent?: string | null; theme?: ThemeId} = {}) {
  const style = THEME_STYLE[opts.theme ?? 'klasik'];
  const brand = opts.accent ?? style.brand;
  const paper = /--paper:(#[0-9a-f]{6})/.exec(style.vars)?.[1] ?? '#faf6ee';
  const dir = MENU_LANGS.find((l) => l.code === lang)?.dir ?? 'ltr';
  return `<!doctype html>
<html lang="${lang}" dir="${dir}">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<title>${e(title)}</title>
${opts.description ? `<meta name="description" content="${e(opts.description)}">` : ''}
${opts.noindex ? '<meta name="robots" content="noindex">' : ''}
<meta name="theme-color" content="${paper}">
<link rel="icon" href="/brand/logo-192.png">
<style>${CSS}:root{${style.vars};--brand:${brand};--on-brand:${onColour(brand)}}${style.css ?? ''}</style>
</head>
<body class="t-${opts.theme ?? 'klasik'} l-${THEMES.find((t) => t.id === (opts.theme ?? 'klasik'))!.layout}">${body}</body>
</html>`;
}

function render(menu: FullMenu, lang: MenuLang, preview: boolean, base: string, theme: ThemeId, trying = false) {
  const {venue, categories, items} = menu;
  const grid = THEMES.find((x) => x.id === theme)!.layout === 'grid';
  const ui = GUEST_UI[lang];
  const def = venue.defaultLang;
  const t = (x: Parameters<typeof pick>[0]) => pick(x, lang, def);
  const info = venue.info;

  const visible = categories
    .filter((c) => !c.hidden)
    .map((c) => ({c, list: items.filter((i) => i.categoryId === c.id && !i.hidden && !i.soldOut)}))
    .filter((g) => g.list.length);

  const langLinks =
    venue.langs.length > 1
      ? `<nav class="langs" aria-label="${e(ui.language)}">${venue.langs
          .map((code) => {
            const l = MENU_LANGS.find((x) => x.code === code)!;
            return `<a href="${base}?lang=${code}${trying ? `&tema=${theme}` : ''}" lang="${code}" hreflang="${code}"${code === lang ? ' aria-current="true"' : ''}>${e(l.name)}</a>`;
          })
          .join('')}</nav>`
      : '';

  const catNav =
    visible.length > 1
      ? `<nav class="cats" aria-label="${e(ui.menu)}"><div class="wrap">${visible.map((g) => `<a href="#k-${g.c.id}">${e(t(g.c.name))}</a>`).join('')}</div></nav>`
      : '';

  const sections = visible
    .map(({c, list}) => {
      const lis = list
        .map((i) => {
          const tags = i.tags
            .map((code) => TAGS.find((x) => x.code === code))
            .filter(Boolean)
            .map((x) => `<span class="tag"><span aria-hidden="true">${x!.icon}</span> ${e(x!.name[lang])}</span>`);
          const allergens = i.allergens
            .map((code) => ALLERGENS.find((a) => a.code === code)?.name[lang])
            .filter(Boolean)
            .join(', ');
          const meta = [...tags, allergens ? `<span class="allergen">${e(ui.allergens)}: ${e(allergens)}</span>` : ''].filter(Boolean).join('');
          const desc = t(i.description);
          const name = t(i.name);
          const photo = i.photo
            ? `<a class="thumb" href="${imageUrl(i.photo)}"><img src="${imageUrl(i.photo, !grid)}" alt="${e(name)}" width="88" height="88" loading="lazy" decoding="async"></a>`
            : '';
          return `<li class="item${photo ? ' has-photo' : ''}">${photo}<div class="row"><h3>${e(name)}</h3>${i.priceCents !== null ? `<span class="price">₺${formatPrice(i.priceCents)}</span>` : ''}</div>${desc ? `<p class="desc">${e(desc)}</p>` : ''}${meta ? `<p class="meta">${meta}</p>` : ''}</li>`;
        })
        .join('');
      return `<section id="k-${c.id}" aria-labelledby="h-${c.id}"><h2 id="h-${c.id}">${e(t(c.name))}</h2><ul class="items">${lis}</ul></section>`;
    })
    .join('');

  const note = t(info.note);
  const digits = (s: string) => s.replace(/[^\d+]/g, '');
  const actions = [
    info.phone ? `<a href="tel:${e(digits(info.phone))}">${e(ui.call)}</a>` : '',
    info.whatsapp ? `<a class="alt" href="https://wa.me/${e(digits(info.whatsapp).replace(/^\+/, ''))}" rel="noopener">WhatsApp</a>` : '',
    info.instagram ? `<a class="alt" href="https://instagram.com/${encodeURIComponent(info.instagram)}" rel="noopener">Instagram</a>` : '',
    info.mapsUrl ? `<a class="alt" href="${e(info.mapsUrl)}" rel="noopener">${e(ui.directions)}</a>` : '',
  ].filter(Boolean);

  const footer = `<footer class="wrap">
${info.wifiName ? `<div class="wifi"><b>${e(ui.wifi)}: ${e(info.wifiName)}</b>${info.wifiPassword ? `${e(ui.password)}: <span dir="ltr">${e(info.wifiPassword)}</span>` : ''}</div>` : ''}
${actions.length ? `<div class="actions">${actions.join('')}</div>` : ''}
${info.hours ? `<p><b>${e(ui.hours)}:</b> ${e(info.hours)}</p>` : ''}
${info.address ? `<p>${e(info.address)}</p>` : ''}
<p class="small">${e(ui.prices)}</p>
<p class="small"><a href="https://likya.studio${lang === 'tr' ? '' : '/en'}">${e(ui.madeWith)}</a></p>
</footer>`;

  const banner = trying
    ? `Tema önizlemesi · “${THEMES.find((x) => x.id === theme)!.name}” henüz kaydedilmedi; yalnızca siz görüyorsunuz.`
    : preview
      ? 'Önizleme · Bu menü henüz yayında değil; yalnızca siz görüyorsunuz.'
      : '';
  const body = `${banner ? `<p class="preview">${e(banner)}</p>` : ''}
${venue.cover ? `<div class="cover"><img src="${imageUrl(venue.cover)}" alt="" width="680" height="230" fetchpriority="high"></div>` : ''}
<header class="top wrap"><div class="brand">${venue.logo ? `<img class="logo" src="${imageUrl(venue.logo)}" alt="" width="64" height="64">` : ''}<h1>${e(venue.name)}</h1></div>${langLinks}${note ? `<p class="note">${e(note)}</p>` : ''}</header>
${catNav}
<main class="wrap">${sections || `<p class="empty">${e(ui.menu)} …</p>`}</main>
${footer}`;
  return page(lang, `${venue.name} · ${ui.menu}`, body, {noindex: preview, description: `${venue.name} · ${ui.menu}`, accent: venue.accent, theme});
}

export const onRequestGet: PagesFunction<Env, 'slug'> = async ({request, env, params}) => {
  const slug = String(params.slug ?? '').toLowerCase();
  const venue = /^[a-z0-9-]{1,48}$/.test(slug) ? await venueBy(env, 'slug', slug) : null;
  let preview = false;
  // ?tema=… lets the venue's editors try another theme before saving it.
  const asked = new URL(request.url).searchParams.get('tema');
  let canEdit = false;
  if (venue && (!venue.published || isTheme(asked))) {
    const user = await currentUser(env, request);
    canEdit = !!user && canEditVenue(user, venue.id);
    preview = !venue.published && canEdit;
  }
  const trying = canEdit && isTheme(asked) && asked !== (venue?.theme ?? 'klasik');
  if (!venue || (!venue.published && !preview)) {
    const lang = chooseLang(request, ['tr', 'en'], 'tr');
    return new Response(page(lang, 'Likya Menü', `<main class="wrap"><p class="empty">${e(GUEST_UI[lang].notFound)}</p></main>`, {noindex: true}), {
      status: 404,
      headers: {'content-type': 'text/html; charset=utf-8', ...SECURITY_HEADERS},
    });
  }
  const lang = chooseLang(request, venue.langs, venue.defaultLang);
  const theme: ThemeId = trying ? (asked as ThemeId) : (venue.theme ?? 'klasik');
  const html = render(await loadMenu(env, venue), lang, preview || trying, `/m/${venue.slug}`, theme, trying);
  return new Response(html, {
    headers: {
      'content-type': 'text/html; charset=utf-8',
      'cache-control': preview || trying ? 'private, no-store' : 'public, max-age=0, must-revalidate',
      vary: 'Accept-Language, Cookie',
      'content-security-policy': "default-src 'none'; style-src 'unsafe-inline'; img-src 'self'; base-uri 'none'; form-action 'none'; frame-ancestors 'none'",
      ...SECURITY_HEADERS,
    },
  });
};
