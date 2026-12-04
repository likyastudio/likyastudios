import {useState, type ReactNode} from 'react';
import {Button} from '@astryxdesign/core/Button';
import {Link, stripLang, useL, useLang, usePath} from './router';
import {COURSES, DEMO_EN, DEMO_TR, EMAIL, EMAIL_ADDRESS, NAV, PHONE_DISPLAY, whatsapp} from './site';

function Announcement() {
  const l = useL();
  return (
    <div className="announce">
      <p className="container">
        <strong>{l('Bugünün menüsünde:', 'On today’s menu:')}</strong>{' '}
        {l('Kurulum bizden · Türkiye’nin her yerine uzaktan · Misafir uygulama indirmez ·', 'We do the setup · Anywhere in Türkiye, remotely · No app for your guests ·')}{' '}
        <Link to="/araclar/qr-kod-olusturucu">{l('Ücretsiz QR kod oluşturucu', 'Free QR code generator')}</Link>
      </p>
    </div>
  );
}

/** TR | EN switch that keeps the visitor on the same page. */
function LangSwitch() {
  const lang = useLang();
  const base = stripLang(usePath());
  // Every page has an English twin except blog posts, which are Turkish only.
  const enTarget = base.startsWith('/blog/') ? '/en/blog' : base === '/' ? '/en' : '/en' + base;
  return (
    <div className="langswitch" role="group" aria-label={lang === 'en' ? 'Language' : 'Dil'}>
      <Link to={base} keepLang={false} lang="tr" hrefLang="tr" aria-current={lang === 'tr' ? 'true' : undefined}>
        TR
      </Link>
      <Link to={enTarget} keepLang={false} lang="en" hrefLang="en" aria-current={lang === 'en' ? 'true' : undefined}>
        EN
      </Link>
    </div>
  );
}

function Header() {
  const l = useL();
  const [open, setOpen] = useState(false);
  const demo = whatsapp(l(DEMO_TR, DEMO_EN));
  return (
    <header className="header">
      <div className="container header__row">
        <Link className="brand" to="/" aria-label={l('Likya Menü, ana sayfa', 'Likya Menü, home')}>
          <img src="/brand/logo-192.png" alt="" width="36" height="36" />
          <span>Likya Menü</span>
        </Link>
        <nav aria-label={l('Ana menü', 'Main menu')} className="header__nav">
          {NAV.map((n) => (
            <Link key={n.to} to={n.to}>
              {l(n.tr, n.en)}
            </Link>
          ))}
        </nav>
        <div className="header__actions">
          <LangSwitch />
          <Button label={l('Demo iste', 'Get a demo')} variant="primary" size="md" href={demo} target="_blank" rel="noopener noreferrer" />
          <button type="button" className="header__toggle" aria-expanded={open} aria-controls="mobil-menu" onClick={() => setOpen((o) => !o)}>
            <span className="visually-hidden">{open ? l('Menüyü kapat', 'Close menu') : l('Menüyü aç', 'Open menu')}</span>
            <span aria-hidden="true">{open ? '✕' : '☰'}</span>
          </button>
        </div>
      </div>
      {open && (
        <nav id="mobil-menu" aria-label={l('Mobil menü', 'Mobile menu')} className="container header__mobile">
          {NAV.map((n) => (
            <Link key={n.to} to={n.to} onClick={() => setOpen(false)}>
              {l(n.tr, n.en)}
            </Link>
          ))}
          <a className="header__mobilecta" href={demo} target="_blank" rel="noopener noreferrer">
            {l('WhatsApp’tan demo iste →', 'Get a demo on WhatsApp →')}
          </a>
        </nav>
      )}
      <nav aria-label={l('Sayfa bölümleri', 'Page sections')} className="courses">
        <div className="container courses__row">
          {COURSES.map((c) => (
            <Link key={c.to + c.tr} className="course" to={c.to}>
              <span aria-hidden="true">{c.emoji}</span>
              {l(c.tr, c.en)}
            </Link>
          ))}
        </div>
      </nav>
    </header>
  );
}

type Col = {tr: string; en: string; links: {to: string; tr: string; en: string}[]};

const FOOTER_COLUMNS: Col[] = [
  {
    tr: 'Ürün',
    en: 'Product',
    links: [
      {to: '/#nasil-calisir', tr: 'Nasıl çalışır', en: 'How it works'},
      {to: '/#ozellikler', tr: 'Özellikler', en: 'Features'},
      {to: '/#diller', tr: 'Diller', en: 'Languages'},
      {to: '/#alerjenler', tr: 'Alerjenler', en: 'Allergens'},
      {to: '/web-sitesi', tr: 'Web sitesi kurulumu', en: 'Website setup'},
      {to: '/#hesap', tr: 'Hesap', en: 'Pricing'},
    ],
  },
  {
    tr: 'Ücretsiz araçlar',
    en: 'Free tools',
    links: [
      {to: '/araclar/qr-kod-olusturucu', tr: 'QR kod oluşturucu', en: 'QR code generator'},
      {to: '/araclar/wifi-qr-kod-olusturucu', tr: 'Wi-Fi QR oluşturucu', en: 'Wi-Fi QR generator'},
      {to: '/yardim/google-haritalarda-menu', tr: 'Google Haritalar’da menü', en: 'Menu on Google Maps'},
    ],
  },
  {
    tr: 'Kaynaklar',
    en: 'Resources',
    links: [
      {to: '/yardim', tr: 'Yardım merkezi', en: 'Help centre'},
      {to: '/sss', tr: 'Sık sorulanlar', en: 'FAQ'},
      {to: '/blog', tr: 'Blog', en: 'Blog'},
      {to: '/#iletisim', tr: 'İletişim', en: 'Contact'},
      {to: '/#hakkimizda', tr: 'Hakkımızda', en: 'About us'},
    ],
  },
  {
    tr: 'Yasal',
    en: 'Legal',
    links: [
      {to: '/gizlilik-politikasi', tr: 'Gizlilik Politikası', en: 'Privacy Policy'},
      {to: '/cerez-politikasi', tr: 'Çerez Politikası', en: 'Cookie Policy'},
      {to: '/kullanim-kosullari', tr: 'Kullanım Koşulları', en: 'Terms of Use'},
      {to: '/hizmet-iptali-ve-iade', tr: 'İptal ve İade', en: 'Cancellation and Refunds'},
      {to: '/erisilebilirlik', tr: 'Erişilebilirlik', en: 'Accessibility'},
      {to: '/kunye', tr: 'Künye', en: 'Imprint'},
    ],
  },
];

function Footer() {
  const l = useL();
  return (
    <footer className="footer">
      <div className="container footer__grid">
        <div className="footer__brand">
          <Link className="brand" to="/">
            <img src="/brand/logo-192.png" alt="" width="40" height="40" loading="lazy" />
            <span>Likya Menü</span>
          </Link>
          <p>
            {l(
              'Restoran, meyhane, balıkçı, kafe, pastane, beach club ve oteller için QR menü ve web sitesi. Kurulumu Likya Studios yapar; Türkiye’nin her yerine uzaktan.',
              'QR menus and websites for restaurants, meyhanes, fish restaurants, cafés, bakeries, beach clubs and hotels. Set up by Likya Studios, remotely, anywhere in Türkiye.',
            )}
          </p>
          <p className="footer__contact">
            <a href={whatsapp(l(DEMO_TR, DEMO_EN))} target="_blank" rel="noopener noreferrer">WhatsApp: {PHONE_DISPLAY}</a>
            <a href={EMAIL}>{EMAIL_ADDRESS}</a>
          </p>
        </div>
        {FOOTER_COLUMNS.map((col) => (
          <div key={col.tr}>
            <h2 className="footer__title">{l(col.tr, col.en)}</h2>
            <ul className="footer__links">
              {col.links.map((x) => (
                <li key={x.to}>
                  <Link to={x.to}>{l(x.tr, x.en)}</Link>
                </li>
              ))}
            </ul>
          </div>
        ))}
      </div>
      <div className="container footer__base">
        <p>© 2026 Likya Studios · Kemer, Antalya</p>
        <a href="#top">{l('Başa dön ↑', 'Back to top ↑')}</a>
      </div>
    </footer>
  );
}

export function Layout({children}: {children: ReactNode}) {
  const l = useL();
  return (
    <>
      <a className="skip" href="#main">{l('İçeriğe geç', 'Skip to content')}</a>
      <div id="top" />
      <Announcement />
      <Header />
      <main id="main">{children}</main>
      <Footer />
    </>
  );
}

export function PageHead({eyebrow, title, lead, children}: {eyebrow: string; title: ReactNode; lead?: ReactNode; children?: ReactNode}) {
  return (
    <section className="pagehead">
      <div className="container">
        <p className="eyebrow">{eyebrow}</p>
        <h1>{title}</h1>
        {lead && <p className="lead">{lead}</p>}
        {children}
      </div>
    </section>
  );
}
