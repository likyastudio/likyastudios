import {useState} from 'react';
import {Button} from '@astryxdesign/core/Button';
import {SegmentedControl, SegmentedControlItem} from '@astryxdesign/core/SegmentedControl';
import {Switch} from '@astryxdesign/core/Switch';
import {Collapsible, CollapsibleGroup} from '@astryxdesign/core/Collapsible';
import {DISHES, LANGS, UI, type Lang} from './menu';

const WHATSAPP = 'https://wa.me/905457760557?text=' + encodeURIComponent('Merhaba, Likya Menü için demo istiyorum.');
const EMAIL = 'mailto:likyastudios@gmail.com?subject=' + encodeURIComponent('Likya Menü');

function Nav() {
  return (
    <header className="nav">
      <div className="container nav__row">
        <a className="brand" href="#top" aria-label="Likya Menü, sayfanın başı">
          <img src="/brand/logo-192.png" alt="" width="40" height="40" />
          <span>Likya Menü</span>
        </a>
        <nav aria-label="Bölümler" className="nav__links">
          <a href="#servis">Bir akşam</a>
          <a href="#kurulum">Kurulum</a>
          <a href="#neler-var">Neler var</a>
          <a href="#sorular">Sorular</a>
        </nav>
        <Button label="Demo iste" variant="primary" size="lg" href={WHATSAPP} target="_blank" rel="noopener noreferrer" />
      </div>
    </header>
  );
}

function Phone({lang, levrekOut, showAllergens}: {lang: Lang; levrekOut: boolean; showAllergens: boolean}) {
  const ui = UI[lang];
  const dishes = DISHES.filter((d) => !(levrekOut && d.id === 'levrek'));
  return (
    <div className="phone" aria-label="Örnek QR menü" role="region" lang={lang}>
      <div className="phone__top">
        <img src="/brand/logo-192.png" alt="" width="28" height="28" />
        <span>{ui.venue}</span>
      </div>
      <h3 className="phone__section">{ui.section}</h3>
      <ul className="phone__list">
        {dishes.map((d) => (
          <li key={d.id} className="dish">
            <div className="dish__head">
              <span className="dish__name">{d.name[lang]}</span>
              <span className="dish__price figure">₺{d.price}</span>
            </div>
            <span className="dish__note">{d.note[lang]}</span>
            {showAllergens && (
              <span className="dish__allergen">
                {ui.allergens}: {d.allergens[lang]}
              </span>
            )}
          </li>
        ))}
      </ul>
      {levrekOut && <p className="phone__out">{DISHES[1].name[lang]}: {ui.soldOut}</p>}
    </div>
  );
}

function Hero() {
  const [lang, setLang] = useState<Lang>('tr');
  const [levrekOut, setLevrekOut] = useState(false);
  const [showAllergens, setShowAllergens] = useState(true);
  return (
    <section className="hero" id="top" aria-labelledby="hero-title">
      <div className="container hero__grid">
        <div className="hero__text">
          <h1 id="hero-title">Menünüz masada, misafirin dilinde.</h1>
          <p className="lead">QR menünüzü biz kurarız; fiyatları, bitenleri ve dilleri siz yönetirsiniz.</p>
          <div className="actions">
            <Button label="WhatsApp’tan demo iste" variant="primary" size="lg" href={WHATSAPP} target="_blank" rel="noopener noreferrer" />
            <Button label="Menüyü deneyin" variant="ghost" size="lg" href="#deneyin" />
          </div>
        </div>
        <figure className="hero__demo" id="deneyin">
          <Phone lang={lang} levrekOut={levrekOut} showAllergens={showAllergens} />
          <div className="panel" aria-label="İşletme paneli">
            <p className="panel__title">Sizin paneliniz</p>
            <SegmentedControl label="Menü dili" value={lang} onChange={(v) => setLang(v as Lang)} size="md" layout="fill">
              {LANGS.map((l) => (
                <SegmentedControlItem key={l.value} value={l.value} label={l.label} />
              ))}
            </SegmentedControl>
            <Switch label="Levrek bitti" value={levrekOut} onChange={setLevrekOut} labelSpacing="spread" width="100%" />
            <Switch label="Alerjenleri göster" value={showAllergens} onChange={setShowAllergens} labelSpacing="spread" width="100%" />
            <p className="caption">Örnek bir menü; isimler ve fiyatlar temsilîdir.</p>
          </div>
        </figure>
      </div>
    </section>
  );
}

const EVENING = [
  {time: '18.30', head: 'İlk masa oturur, menüyü okutur.', body: 'Telefon kamerası yeter; uygulama indirilmez.'},
  {time: '20.10', head: 'Levrek biter, menüden kalkar.', body: 'Panelden tek dokunuş; garson kötü haberle dönmez.'},
  {time: '21.00', head: 'Almanya’dan gelen masa kendi dilinde okur.', body: 'Çevirileri biz yaparız, siz kontrol edersiniz.'},
  {time: '22.40', head: '“İçinde süt var mı?” sorusu masada cevaplanır.', body: 'Alerjenler her ürünün altında yazar.'},
];

function Evening() {
  return (
    <section className="section" id="servis" aria-labelledby="servis-title">
      <div className="container">
        <h2 id="servis-title">Bir akşam servisi, menünün gözünden.</h2>
        <ol className="log">
          {EVENING.map((e) => (
            <li key={e.time} className="log__row">
              <span className="log__time figure">{e.time}</span>
              <div>
                <h3>{e.head}</h3>
                <p>{e.body}</p>
              </div>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}

const STEPS = [
  {n: '1', head: 'Menünüzü gönderin', body: 'Türkiye’nin neresinde olursanız olun; fotoğraf, PDF ya da Excel’i WhatsApp’tan yollayın.'},
  {n: '2', head: 'Biz kurarız', body: 'Kategoriler, çeviriler, logonuz ve baskıya hazır QR dosyası.'},
  {n: '3', head: 'Siz onaylarsınız', body: 'Yayına alırız; fiyatı ve bitenleri sonra siz değiştirirsiniz.'},
];

function Setup() {
  return (
    <section className="section band" id="kurulum" aria-labelledby="kurulum-title">
      <div className="container">
        <h2 id="kurulum-title">Kurulumu biz yaparız.</h2>
        <ol className="steps">
          {STEPS.map((s) => (
            <li key={s.n} className="step">
              <span className="step__n figure" aria-hidden="true">{s.n}</span>
              <h3>{s.head}</h3>
              <p>{s.body}</p>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}

const FEATURES: [string, string][] = [
  ['Fotoğraflı ürünler', 'Fotoğraf, açıklama ve fiyat'],
  ['Alerjen ve içerik', 'Alerjen, içerik ve diyet etiketi'],
  ['Birden çok dil', 'Türkçe, İngilizce, Rusça, Almanca ve fazlası'],
  ['Biten ürünü gizleme', 'Tek dokunuşla kaldırma ve geri açma'],
  ['Masa ve şube QR’ı', 'Her nokta için ayrı kod, tek panel'],
  ['İletişim satırı', 'Wi-Fi, telefon, Instagram ve yol tarifi'],
];

function Features() {
  return (
    <section className="section" id="neler-var" aria-labelledby="neler-title">
      <div className="container split">
        <h2 id="neler-title">Menüde neler var?</h2>
        <table className="table">
          <caption className="visually-hidden">Likya Menü özellikleri</caption>
          <tbody>
            {FEATURES.map(([k, v]) => (
              <tr key={k}>
                <th scope="row">{k}</th>
                <td>{v}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </section>
  );
}

const VENUES = ['Meyhaneler ve balıkçılar', 'Beach club ve oteller', 'Kafeler ve pastaneler', 'Restoranlar ve lokantalar'];

function Venues() {
  return (
    <section className="section" aria-labelledby="kimler-title">
      <div className="container venues">
        <figure className="photo venues__photo">
          <img
            src="/photos/terrace-sunset.webp"
            alt="Gün batımında kurulmuş masalarıyla bir restoran salonu"
            width="1600"
            height="1181"
            loading="lazy"
          />
        </figure>
        <div className="venues__text">
          <h2 id="kimler-title">Menüsü sezonla değişen yerler için.</h2>
          <ul className="venues__list">
            {VENUES.map((v) => (
              <li key={v}>{v}</li>
            ))}
          </ul>
        </div>
      </div>
    </section>
  );
}

const FAQ = [
  {q: 'Misafir uygulama indirmek zorunda mı?', a: 'Hayır. Menü bir web sayfasıdır; telefon kamerasıyla QR okutulunca açılır.'},
  {q: 'Fiyatları kendim değiştirebilir miyim?', a: 'Evet. Fiyat, ürün ve biten ürün değişikliklerini panelden siz yaparsınız.'},
  {q: 'Menü sipariş ya da ödeme alır mı?', a: 'Hayır. Likya Menü bir menüdür; siparişi garsonunuz almaya devam eder.'},
  {q: 'Fiyatı ne kadar?', a: 'Menünüzün büyüklüğüne ve dil sayısına göre değişir. WhatsApp’tan yazın, aynı gün söyleyelim.'},
];

function Questions() {
  return (
    <section className="section" id="sorular" aria-labelledby="sorular-title">
      <div className="container split">
        <h2 id="sorular-title">Sık sorulanlar</h2>
        <CollapsibleGroup type="single" hasDividers density="spacious">
          {FAQ.map((f) => (
            <Collapsible key={f.q} value={f.q} trigger={<span className="faq__q">{f.q}</span>} defaultIsOpen={false}>
              <p className="faq__a">{f.a}</p>
            </Collapsible>
          ))}
        </CollapsibleGroup>
      </div>
    </section>
  );
}

function Close() {
  return (
    <section className="section close" aria-labelledby="close-title">
      <div className="container close__row">
        <h2 id="close-title">Menünüzü gönderin, kurulumu konuşalım.</h2>
        <div className="actions">
          <Button label="WhatsApp’tan yazın" variant="primary" size="lg" href={WHATSAPP} target="_blank" rel="noopener noreferrer" />
          <Button label="E-posta gönderin" variant="ghost" size="lg" href={EMAIL} />
        </div>
      </div>
    </section>
  );
}

function Footer() {
  return (
    <footer className="footer">
      <div className="container footer__grid">
        <div className="footer__brand">
          <img src="/brand/logo-192.png" alt="Likya Studios logosu" width="64" height="64" loading="lazy" />
          <p>Likya Menü, Likya Studios’un ürünüdür. Türkiye’nin her yerindeki işletmelere kurulum yapıyoruz.</p>
        </div>
        <ul className="footer__links">
          <li><a href={WHATSAPP} target="_blank" rel="noopener noreferrer">WhatsApp: +90 545 776 05 57</a></li>
          <li><a href={EMAIL}>likyastudios@gmail.com</a></li>
          <li><a href="https://likyastudios.live" rel="noopener">likyastudios.live</a></li>
        </ul>
        <p className="credits">
          Fotoğraf:{' '}
          <a href="https://commons.wikimedia.org/wiki/File:Restaurant_N%C3%A4sinneula.jpg" rel="noopener noreferrer">kallerna</a>{' '}
          (CC BY-SA 4.0, Wikimedia Commons)
        </p>
      </div>
    </footer>
  );
}

export function App() {
  return (
    <>
      <a className="skip" href="#main">İçeriğe geç</a>
      <Nav />
      <main id="main">
        <Hero />
        <Evening />
        <Setup />
        <Features />
        <Venues />
        <Questions />
        <Close />
      </main>
      <Footer />
    </>
  );
}
