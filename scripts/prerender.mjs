// Writes one static HTML file per route (Turkish at the root, English under /en),
// plus 404.html, sitemap.xml and robots.txt.
import {mkdirSync, readFileSync, rmSync, writeFileSync} from 'node:fs';
import {dirname, join, resolve} from 'node:path';
import {pathToFileURL} from 'node:url';

const ORIGIN = 'https://likya.studio';
const dist = resolve('dist');
const ssr = await import(pathToFileURL(resolve('dist-ssr/entry-server.js')).href);
const template = readFileSync(join(dist, 'index.html'), 'utf8');

const esc = (s) => s.replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
const url = (path) => ORIGIN + path;

function jsonLd(route) {
  const blocks = [];
  if (route.path === '/' || route.path === '/en') {
    blocks.push({
      '@context': 'https://schema.org',
      '@type': 'Organization',
      name: 'Likya Studios',
      url: ORIGIN,
      logo: ORIGIN + '/brand/logo-512.png',
      email: 'likyastudios@gmail.com',
      telephone: '+90 545 776 05 57',
      address: {'@type': 'PostalAddress', addressLocality: 'Kemer', addressRegion: 'Antalya', addressCountry: 'TR'},
      areaServed: 'TR',
    });
  }
  if (route.path === '/sss' || route.path === '/en/sss') {
    const groups = route.lang === 'en' ? ssr.FAQ_GROUPS_EN : ssr.FAQ_GROUPS;
    blocks.push({
      '@context': 'https://schema.org',
      '@type': 'FAQPage',
      inLanguage: route.lang,
      mainEntity: groups.flatMap((g) => g.items).map((f) => ({
        '@type': 'Question',
        name: f.q,
        acceptedAnswer: {'@type': 'Answer', text: f.a},
      })),
    });
  }
  return blocks.map((b) => `<script type="application/ld+json">${JSON.stringify(b).replace(/</g, '\u003c')}</script>`);
}

// hreflang pairs: each page names itself and its twin, with Turkish as the default.
function alternates(route) {
  const twin = ssr.alternateOf(route);
  if (!twin) return [];
  const tr = route.lang === 'tr' ? route.path : twin;
  const en = route.lang === 'en' ? route.path : twin;
  return [
    `<link rel="alternate" hreflang="tr" href="${url(tr)}" />`,
    `<link rel="alternate" hreflang="en" href="${url(en)}" />`,
    `<link rel="alternate" hreflang="x-default" href="${url(tr)}" />`,
  ];
}

function page(route, {noindex = false} = {}) {
  const title = esc(ssr.fullTitle(route));
  const description = esc(route.description);
  const locale = route.lang === 'en' ? 'en_US' : 'tr_TR';
  let html = template
    .replace('<html lang="tr">', `<html lang="${route.lang}">`)
    .replace(/<title>.*?<\/title>/s, `<title>${title}</title>`)
    .replace(/<meta name="description" content=".*?" \/>/s, `<meta name="description" content="${description}" />`)
    .replace(/<link rel="canonical" href=".*?" \/>/, `<link rel="canonical" href="${url(route.path)}" />`)
    .replace(/<meta property="og:url" content=".*?" \/>/, `<meta property="og:url" content="${url(route.path)}" />`)
    .replace(/<meta property="og:title" content=".*?" \/>/, `<meta property="og:title" content="${title}" />`)
    .replace(/<meta property="og:description" content=".*?" \/>/s, `<meta property="og:description" content="${description}" />`)
    .replace('<div id="root"></div>', `<div id="root">${ssr.render(route.path)}</div>`);
  const extra = [
    `<meta property="og:locale" content="${locale}" />`,
    ...(noindex ? [] : alternates(route)),
    ...jsonLd(route),
    ...(noindex ? ['<meta name="robots" content="noindex" />'] : []),
  ];
  return html.replace('</head>', `    ${extra.join('\n    ')}\n  </head>`);
}

for (const route of ssr.ROUTES) {
  // /sss is written as sss.html and /en as en.html, so Cloudflare Pages serves them without a trailing-slash redirect.
  const file = route.path === '/' ? join(dist, 'index.html') : join(dist, `${route.path.slice(1)}.html`);
  mkdirSync(dirname(file), {recursive: true});
  writeFileSync(file, page(route));
}
writeFileSync(join(dist, '404.html'), page(ssr.NOT_FOUND, {noindex: true}));

const today = new Date().toISOString().slice(0, 10);
const entry = (r) => {
  const twin = ssr.alternateOf(r);
  const links = twin
    ? [
        `    <xhtml:link rel="alternate" hreflang="${r.lang}" href="${url(r.path)}"/>`,
        `    <xhtml:link rel="alternate" hreflang="${r.lang === 'tr' ? 'en' : 'tr'}" href="${url(twin)}"/>`,
      ]
    : [];
  return [`  <url>`, `    <loc>${url(r.path)}</loc>`, `    <lastmod>${today}</lastmod>`, ...links, `  </url>`].join('\n');
};
writeFileSync(
  join(dist, 'sitemap.xml'),
  `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">\n${ssr.ROUTES.map(entry).join('\n')}\n</urlset>\n`,
);
writeFileSync(join(dist, 'robots.txt'), `User-agent: *\nAllow: /\nDisallow: /panel\nDisallow: /api/\n\nSitemap: ${ORIGIN}/sitemap.xml\n`);

rmSync(resolve('dist-ssr'), {recursive: true, force: true});
const en = ssr.ROUTES.filter((r) => r.lang === 'en').length;
console.log(`prerendered ${ssr.ROUTES.length - en} Turkish + ${en} English pages + 404, sitemap.xml, robots.txt`);
