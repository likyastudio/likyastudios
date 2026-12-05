// Guest menu at likya.studio/m/<slug>: plain server-rendered HTML, no JavaScript, fast on any phone.
import {
  ALLERGENS,
  GUEST_UI,
  MENU_LANGS,
  TAGS,
  formatPrice,
  isLang,
  pick,
  type FullMenu,
  type MenuLang,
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
body{margin:0;background:var(--paper);color:var(--ink);font:16px/1.5 system-ui,-apple-system,"Segoe UI",Roboto,sans-serif}
a{color:inherit}
.wrap{max-width:680px;margin:0 auto;padding:0 16px}
.top{padding-top:20px;padding-bottom:8px}
.top h1{margin:0;font-size:1.75rem;line-height:1.15;letter-spacing:-.02em}
.langs{display:flex;gap:6px;flex-wrap:wrap;margin-top:12px}
.langs a{display:inline-flex;align-items:center;min-height:36px;padding:0 12px;border-radius:999px;border:1px solid var(--rule);background:var(--card);text-decoration:none;font-size:.875rem}
.langs a[aria-current]{background:var(--ink);color:var(--paper);border-color:var(--ink)}
.cats{position:sticky;top:0;z-index:2;background:var(--paper);border-bottom:1px solid var(--rule)}
.cats .wrap{display:flex;gap:6px;overflow-x:auto;padding-block:10px;scrollbar-width:none}
.cats a{flex:none;min-height:36px;display:inline-flex;align-items:center;padding:0 14px;border-radius:999px;background:var(--soft);text-decoration:none;font-size:.875rem;font-weight:600;white-space:nowrap}
.note{margin:16px 0 0;padding:12px 14px;border-radius:12px;background:var(--soft);color:var(--ink2)}
section{padding-top:24px}
h2{font-size:1.25rem;margin:0 0 8px}
ul.items{list-style:none;margin:0;padding:0;background:var(--card);border:1px solid var(--rule);border-radius:16px}
.item{padding:14px 16px;border-top:1px solid var(--rule)}
.item:first-child{border-top:0}
.row{display:flex;justify-content:space-between;gap:12px;align-items:baseline}
h3{margin:0;font-size:1rem;font-weight:650}
.price{font-weight:650;white-space:nowrap;font-variant-numeric:tabular-nums}
.desc{margin:4px 0 0;color:var(--ink2);font-size:.9375rem}
.meta{margin:6px 0 0;display:flex;flex-wrap:wrap;gap:6px;font-size:.8125rem;color:var(--muted)}
.tag{padding:1px 8px;border-radius:999px;background:var(--soft);color:var(--ink2)}
.allergen{color:var(--accent)}
footer{margin:32px auto 0;padding-top:24px;padding-bottom:40px;border-top:1px solid var(--rule);display:grid;gap:12px;font-size:.9375rem}
.wifi{padding:12px 14px;border-radius:12px;background:var(--card);border:1px solid var(--rule)}
.wifi b{display:block}
.actions{display:flex;flex-wrap:wrap;gap:8px}
.actions a{display:inline-flex;align-items:center;min-height:44px;padding:0 16px;border-radius:999px;background:var(--ink);color:var(--paper);text-decoration:none;font-weight:600;font-size:.9375rem}
.actions a.alt{background:var(--card);color:var(--ink);border:1px solid var(--rule)}
.small{color:var(--muted);font-size:.8125rem}
.preview{background:#ffe08a;color:#2a1f14;text-align:center;padding:8px 16px;font-size:.875rem;font-weight:600}
.empty{padding:40px 0;color:var(--muted)}
[dir=rtl] .row{flex-direction:row-reverse}
`;

function page(lang: MenuLang, title: string, body: string, opts: {noindex?: boolean; description?: string} = {}) {
  const dir = MENU_LANGS.find((l) => l.code === lang)?.dir ?? 'ltr';
  return `<!doctype html>
<html lang="${lang}" dir="${dir}">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<title>${e(title)}</title>
${opts.description ? `<meta name="description" content="${e(opts.description)}">` : ''}
${opts.noindex ? '<meta name="robots" content="noindex">' : ''}
<meta name="theme-color" content="#faf6ee">
<link rel="icon" href="/brand/logo-192.png">
<style>${CSS}</style>
</head>
<body>${body}</body>
</html>`;
}

function render(menu: FullMenu, lang: MenuLang, preview: boolean, base: string) {
  const {venue, categories, items} = menu;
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
            return `<a href="${base}?lang=${code}${preview ? '&onizleme=1' : ''}" lang="${code}" hreflang="${code}"${code === lang ? ' aria-current="true"' : ''}>${e(l.name)}</a>`;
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
          return `<li class="item"><div class="row"><h3>${e(t(i.name))}</h3>${i.priceCents !== null ? `<span class="price">₺${formatPrice(i.priceCents)}</span>` : ''}</div>${desc ? `<p class="desc">${e(desc)}</p>` : ''}${meta ? `<p class="meta">${meta}</p>` : ''}</li>`;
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

  const body = `${preview ? '<p class="preview">Önizleme · Bu menü henüz yayında değil; yalnızca siz görüyorsunuz.</p>' : ''}
<header class="top wrap"><h1>${e(venue.name)}</h1>${langLinks}${note ? `<p class="note">${e(note)}</p>` : ''}</header>
${catNav}
<main class="wrap">${sections || `<p class="empty">${e(ui.menu)} …</p>`}</main>
${footer}`;
  return page(lang, `${venue.name} · ${ui.menu}`, body, {noindex: preview, description: `${venue.name} · ${ui.menu}`});
}

export const onRequestGet: PagesFunction<Env, 'slug'> = async ({request, env, params}) => {
  const slug = String(params.slug ?? '').toLowerCase();
  const venue = /^[a-z0-9-]{1,48}$/.test(slug) ? await venueBy(env, 'slug', slug) : null;
  let preview = false;
  if (venue && !venue.published) {
    const user = await currentUser(env, request);
    preview = !!user && canEditVenue(user, venue.id);
  }
  if (!venue || (!venue.published && !preview)) {
    const lang = chooseLang(request, ['tr', 'en'], 'tr');
    return new Response(page(lang, 'Likya Menü', `<main class="wrap"><p class="empty">${e(GUEST_UI[lang].notFound)}</p></main>`, {noindex: true}), {
      status: 404,
      headers: {'content-type': 'text/html; charset=utf-8', ...SECURITY_HEADERS},
    });
  }
  const lang = chooseLang(request, venue.langs, venue.defaultLang);
  const html = render(await loadMenu(env, venue), lang, preview, `/m/${venue.slug}`);
  return new Response(html, {
    headers: {
      'content-type': 'text/html; charset=utf-8',
      'cache-control': preview ? 'private, no-store' : 'public, max-age=0, must-revalidate',
      vary: 'Accept-Language, Cookie',
      'content-security-policy': "default-src 'none'; style-src 'unsafe-inline'; img-src 'self'; base-uri 'none'; form-action 'none'; frame-ancestors 'none'",
      ...SECURITY_HEADERS,
    },
  });
};
