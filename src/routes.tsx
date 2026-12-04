import type {ReactElement} from 'react';
import {Home} from './pages/Home';
import {BlogIndex, BlogPost, FaqPage, HelpGuide, HelpIndex, LegalPage, NotFound} from './pages/Resources';
import {QrTool, WifiTool} from './pages/Tools';
import {WebsitePage} from './pages/Website';
import {LEGAL_DOCS, LEGAL_DOCS_EN} from './content/legal';
import {GUIDES, GUIDES_EN} from './content/guides';
import {POSTS} from './content/posts';
import type {SiteLang} from './router';

export type Route = {path: string; lang: SiteLang; title: string; description: string; render: () => ReactElement};

type Page = {path: string; title: string; description: string; render: () => ReactElement};

const SITE_TITLE = {tr: 'Likya Menü: Türkiye için QR menü ve web sitesi', en: 'Likya Menü: QR menus and websites for venues in Türkiye'};

// Turkish pages live at the root. Components read the language from the address, so one render function serves both.
const TR: Page[] = [
  {
    path: '/',
    title: SITE_TITLE.tr,
    description: 'Türkiye’nin her yerindeki restoran, meyhane, kafe ve oteller için QR menü ve web sitesi. Kurulumu Likya Studios yapar; fiyatları, bitenleri ve dilleri siz yönetirsiniz.',
    render: () => <Home />,
  },
  {
    path: '/web-sitesi',
    title: 'Restoran ve kafeler için web sitesi kurulumu',
    description: 'Telefonda kusursuz açılan, QR menünüzle bağlı, Google’da bulunan bir web sitesi. Kurulumu Likya Studios yapar.',
    render: () => <WebsitePage />,
  },
  {path: '/sss', title: 'Sık sorulanlar', description: 'Likya Menü hakkında net cevaplar: kurulum, diller, alerjenler, QR baskısı, fiyat ve şubeler.', render: () => <FaqPage />},
  {path: '/yardim', title: 'Yardım merkezi', description: 'Likya Menü için adım adım rehberler: menü gönderme, onay, QR baskısı, servis sırasında değişiklik, yeni dil ve Google Haritalar.', render: () => <HelpIndex />},
  ...GUIDES.map((g) => ({path: `/yardim/${g.slug}`, title: g.title, description: g.summary, render: () => <HelpGuide slug={g.slug} />})),
  {path: '/blog', title: 'Blog', description: 'Restoran, meyhane, kafe ve oteller için pratik yazılar: QR menü, alerjenler, çok dilli menü ve Google Haritalar.', render: () => <BlogIndex />},
  ...POSTS.map((p) => ({path: `/blog/${p.slug}`, title: p.title, description: p.summary, render: () => <BlogPost slug={p.slug} />})),
  {path: '/araclar/qr-kod-olusturucu', title: 'Ücretsiz QR kod oluşturucu', description: 'Her link veya metin için ücretsiz QR kod oluşturun; renk seçin, SVG veya PNG indirin. Üyelik yok, kodun süresi dolmaz.', render: () => <QrTool />},
  {path: '/araclar/wifi-qr-kod-olusturucu', title: 'Ücretsiz Wi-Fi QR oluşturucu', description: 'Misafirleriniz şifre sormadan Wi-Fi’ye bağlansın. Ücretsiz Wi-Fi QR kodu oluşturun ve masa kartına basın.', render: () => <WifiTool />},
  ...LEGAL_DOCS.map((d) => ({path: `/${d.slug}`, title: d.title, description: d.description, render: () => <LegalPage slug={d.slug} />})),
];

// English pages mirror the Turkish paths under /en. Blog posts are Turkish only.
const EN: Page[] = [
  {
    path: '/',
    title: SITE_TITLE.en,
    description: 'QR menus and websites for restaurants, meyhanes, cafés and hotels anywhere in Türkiye. Likya Studios does the setup; you manage prices, sold-out dishes and languages.',
    render: () => <Home />,
  },
  {
    path: '/web-sitesi',
    title: 'Website setup for restaurants and cafés',
    description: 'A website that opens perfectly on phones, links to your QR menu and can be found on Google. Set up by Likya Studios.',
    render: () => <WebsitePage />,
  },
  {path: '/sss', title: 'Frequently asked questions', description: 'Straight answers about Likya Menü: setup, languages, allergens, QR printing, price and branches.', render: () => <FaqPage />},
  {path: '/yardim', title: 'Help centre', description: 'Step-by-step guides for Likya Menü: sending your menu, approval, QR printing, changes during service, new languages and Google Maps.', render: () => <HelpIndex />},
  ...GUIDES_EN.map((g) => ({path: `/yardim/${g.slug}`, title: g.title, description: g.summary, render: () => <HelpGuide slug={g.slug} />})),
  {path: '/blog', title: 'Blog', description: 'Practical posts (in Turkish) for restaurants, meyhanes, cafés and hotels: QR menus, allergens, multilingual menus and Google Maps.', render: () => <BlogIndex />},
  {path: '/araclar/qr-kod-olusturucu', title: 'Free QR code generator', description: 'Create a free QR code for any link or text; pick a colour, download SVG or PNG. No sign-up, and the code never expires.', render: () => <QrTool />},
  {path: '/araclar/wifi-qr-kod-olusturucu', title: 'Free Wi-Fi QR generator', description: 'Let guests join your Wi-Fi without asking for the password. Create a free Wi-Fi QR code and print it on a table card.', render: () => <WifiTool />},
  ...LEGAL_DOCS_EN.map((d) => ({path: `/${d.slug}`, title: d.title, description: d.description, render: () => <LegalPage slug={d.slug} />})),
];

const enPath = (p: string) => (p === '/' ? '/en' : '/en' + p);

// Every public page, in one place: the browser, the pre-renderer and the sitemap read this list.
export const ROUTES: Route[] = [...TR.map((r) => ({...r, lang: 'tr' as const})), ...EN.map((r) => ({...r, path: enPath(r.path), lang: 'en' as const}))];

/** Whether a Turkish path also exists in English. */
export function hasEnglish(trPath: string) {
  return EN.some((r) => r.path === trPath);
}

/** The other-language twin of a route, if one exists. */
export function alternateOf(r: Route): string | undefined {
  if (r.lang === 'en') return r.path === '/en' ? '/' : r.path.slice(3);
  return hasEnglish(r.path) ? enPath(r.path) : undefined;
}

export const NOT_FOUND: Route = {path: '/404', lang: 'tr', title: 'Sayfa bulunamadı', description: 'Aradığınız sayfa bulunamadı.', render: () => <NotFound />};
const NOT_FOUND_EN: Route = {path: '/404', lang: 'en', title: 'Page not found', description: 'The page you are looking for was not found.', render: () => <NotFound />};

export function matchRoute(path: string): Route {
  const p = path.replace(/\/+$/, '').replace(/\.html$/, '') || '/';
  return ROUTES.find((r) => r.path === p) ?? (p === '/en' || p.startsWith('/en/') ? NOT_FOUND_EN : NOT_FOUND);
}

export function fullTitle(r: Route) {
  return r.path === '/' || r.path === '/en' ? r.title : `${r.title} · Likya Menü`;
}
