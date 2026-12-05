import {useState, type FormEvent, type ReactNode} from 'react';
import {Button} from '@astryxdesign/core/Button';
import {SegmentedControl, SegmentedControlItem} from '@astryxdesign/core/SegmentedControl';
import {Switch} from '@astryxdesign/core/Switch';
import {Collapsible, CollapsibleGroup} from '@astryxdesign/core/Collapsible';
import {LANGS, type Lang} from '../menu';
import {Note, Phone} from '../components/Phone';
import {Link, useL, useLang} from '../router';
import {DEMO_EN, DEMO_TR, EMAIL, EMAIL_ADDRESS, PHONE_DISPLAY, whatsapp} from '../site';
import {homeFaq} from '../content/faq';

function useDemoLink() {
  const l = useL();
  return whatsapp(l(DEMO_TR, DEMO_EN));
}

function Hero() {
  const l = useL();
  const demo = useDemoLink();
  return (
    <section className="hero" aria-labelledby="hero-title">
      <div className="container hero__grid">
        <div className="hero__text">
          <p className="pill">
            {l(
              'Restoran, meyhane, kafe ve oteller için QR menü ve web sitesi · Kurulum bizden',
              'QR menus and websites for restaurants, meyhanes, cafés and hotels · We do the setup',
            )}
          </p>
          <h1 id="hero-title">
            {l(
              <>Menünüz masada, <mark>misafirin dilinde.</mark></>,
              <>Your menu on the table, <mark>in your guest’s language.</mark></>,
            )}
          </h1>
          <p className="lead">
            {l(
              <>Menünüzün fotoğrafını gönderin, <strong>kurulumu biz yapalım</strong>. Fiyatları, bitenleri ve dilleri sonra siz yönetin.</>,
              <>Send us a photo of your menu and <strong>we set it up</strong>. Then you manage prices, sold-out dishes and languages.</>,
            )}
          </p>
          <div className="actions">
            <Button label={l('WhatsApp’tan demo iste', 'Get a demo on WhatsApp')} variant="primary" size="lg" href={demo} target="_blank" rel="noopener noreferrer" />
            <Button label={l('Menüyü deneyin', 'Try the menu')} variant="secondary" size="lg" href="#deneyin" />
          </div>
          <p className="trust">
            {l(
              'Uygulama indirmek yok · Komisyon yok · Sipariş sistemi yok · Türkiye’nin her yerine uzaktan',
              'No app to download · No commission · No ordering system · Remote, anywhere in Türkiye',
            )}
          </p>
        </div>
        <div className="hero__visual">
          <Phone time="18.30" label={l('Örnek menü: Liman Meyhanesi, Türkçe', 'Sample menu: Liman Meyhanesi, in English')} />
          <Note who={l('İç ses', 'Inner voice')} time="18.30">
            {l('İlk masa oturdu. Kimse menü için koşmadı; ben de koşmadım.', 'First table seated. Nobody ran for menus, and neither did I.')}
          </Note>
        </div>
      </div>
    </section>
  );
}

function Demo() {
  const l = useL();
  const siteLang = useLang();
  const [lang, setLang] = useState<Lang>(siteLang);
  const [levrekOut, setLevrekOut] = useState(false);
  const [showAllergens, setShowAllergens] = useState(true);
  return (
    <section className="section band" id="deneyin" aria-labelledby="deneyin-title">
      <div className="container split">
        <div className="split__text">
          <p className="course-label">🫒 {l('Soğuk mezeler', 'Cold meze')}</p>
          <h2 id="deneyin-title">
            {l(<>Önce bir lokma alın. <mark>Paneli siz kullanın.</mark></>, <>Have a taste first. <mark>Use the panel yourself.</mark></>)}
          </h2>
          <p className="lead">
            {l(
              'Sağdaki panel sizin; telefondaki menü misafirin. Bir dil seçin, levreği bitirin, alerjenleri kapatın. Gerçek panel de bu kadar sade.',
              'The panel is yours; the menu on the phone is your guest’s. Pick a language, mark the sea bass sold out, hide allergens. The real panel is just as simple.',
            )}
          </p>
          <p className="caption">{l('Temsilî gösterim; işletme adı ve fiyatlar örnektir.', 'Illustration only; the venue name and prices are examples.')}</p>
        </div>
        <figure className="demo">
          <Phone lang={lang} out={levrekOut ? ['levrek'] : []} showAllergens={showAllergens} time="19.05" label={l('Etkileşimli örnek menü', 'Interactive sample menu')} />
          <div className="panel" aria-label={l('İşletme paneli', 'Venue panel')}>
            <p className="panel__title">{l('Sizin paneliniz', 'Your panel')}</p>
            <SegmentedControl label={l('Menü dili', 'Menu language')} value={lang} onChange={(v) => setLang(v as Lang)} size="md" layout="fill">
              {LANGS.map((x) => (
                <SegmentedControlItem key={x.value} value={x.value} label={x.label} />
              ))}
            </SegmentedControl>
            <Switch label={l('Levrek bitti', 'Sea bass sold out')} value={levrekOut} onChange={setLevrekOut} labelSpacing="spread" width="100%" />
            <Switch label={l('Alerjenleri göster', 'Show allergens')} value={showAllergens} onChange={setShowAllergens} labelSpacing="spread" width="100%" />
          </div>
        </figure>
      </div>
    </section>
  );
}

type Scene = {
  id?: string;
  time: string;
  course: string;
  title: ReactNode;
  body: string;
  note: {who: string; text: string};
  phone: React.ComponentProps<typeof Phone>;
};

const SCENES: Record<'tr' | 'en', Scene[]> = {
  tr: [
    {
      time: '20.10',
      course: '🔥 Ara sıcaklar',
      title: <>20.10’da bitti. <mark>20.11’de menüden kalktı.</mark></>,
      body: 'Levrek mi bitti? Panelde tek dokunuşla gizleyin; garson masaya kötü haberle dönmez. Fiyatı da bir kez değiştirirsiniz: QR’da ve Google Haritalar’da aynı menü.',
      note: {who: 'İç ses', text: 'Levrek bitti. Telefondan gizledim, servise döndüm.'},
      phone: {out: ['levrek'], time: '20.11', label: 'Levrek menüden kalkmış örnek menü'},
    },
    {
      id: 'diller',
      time: '21.00',
      course: '🌍 Dünya mutfağı',
      title: <>Almanya’dan gelen masa <mark>kendi dilinde okudu.</mark></>,
      body: 'Menüyü okuyamayan misafir en tanıdık şeyi ister. Çevirileri biz hazırlarız: yemek adını korur, açıklamayı aktarırız. İngilizce, Rusça, Almanca ve fazlası; son onay sizde.',
      note: {who: 'Garsonun gözünden', text: 'Masa Almanca okudu, haydariyi tarif etmem gerekmedi. Sadece gülümsedim.'},
      phone: {lang: 'de', time: '21.00', label: 'Almanca örnek menü'},
    },
    {
      id: 'alerjenler',
      time: '22.40',
      course: '🥜 Kulak misafiri',
      title: <>“İçinde süt var mı?” <mark>Sormadan cevaplandı.</mark></>,
      body: 'Bir ürünü bir kez etiketleyin, menü hep göstersin: alerjenler, kısa içerik, vegan ve vejetaryen etiketleri. Bilgiyi mutfağınız doğrular, biz düzgün gösteririz.',
      note: {who: 'Kulak misafiri', text: '— İçinde süt var mı acaba? — Yazıyor bak: alerjen, süt.'},
      phone: {highlight: 'haydari', time: '22.40', label: 'Alerjenleri görünen örnek menü'},
    },
  ],
  en: [
    {
      time: '20.10',
      course: '🔥 Hot starters',
      title: <>Sold out at 20.10. <mark>Off the menu at 20.11.</mark></>,
      body: 'Out of sea bass? Hide it with one tap in the panel, and your waiter never walks back with bad news. Change a price once and it is right everywhere: the QR menu and Google Maps show the same menu.',
      note: {who: 'Inner voice', text: 'Out of sea bass. Hid it from my phone and went back to service.'},
      phone: {out: ['levrek'], time: '20.11', label: 'Sample menu with the sea bass removed'},
    },
    {
      id: 'diller',
      time: '21.00',
      course: '🌍 World kitchen',
      title: <>The table from Germany <mark>read it in German.</mark></>,
      body: 'Guests who cannot read the menu order the most familiar thing. We prepare the translations: dish names stay, descriptions are translated. English, Russian, German and more; you give the final approval.',
      note: {who: 'From the waiter', text: 'The table read it in German. I didn’t have to explain haydari. I just smiled.'},
      phone: {lang: 'de', time: '21.00', label: 'Sample menu in German'},
    },
    {
      id: 'alerjenler',
      time: '22.40',
      course: '🥜 Overheard',
      title: <>“Is there milk in it?” <mark>Answered before asking.</mark></>,
      body: 'Tag a dish once and the menu always shows it: allergens, short ingredients, vegan and vegetarian labels. Your kitchen confirms the information; we display it clearly.',
      note: {who: 'Overheard', text: '— Is there milk in this? — It says so: allergen, milk.'},
      phone: {highlight: 'haydari', time: '22.40', label: 'Sample menu showing allergens'},
    },
  ],
};

function Evening() {
  const l = useL();
  const lang = useLang();
  return (
    <section className="section" id="servis" aria-labelledby="servis-title">
      <div className="container">
        <p className="course-label">🍽️ {l('Servis', 'Service')}</p>
        <h2 id="servis-title">{l('Bir akşam servisi, menünün gözünden.', 'One evening service, seen through the menu.')}</h2>
        <ol className="scenes">
          {SCENES[lang].map((s, i) => (
            <li key={s.time} id={s.id} className={'scene' + (i % 2 ? ' is-flip' : '')}>
              <div className="scene__text">
                <p className="scene__time num">{s.time}</p>
                <p className="course-label">{s.course}</p>
                <h3>{s.title}</h3>
                <p>{s.body}</p>
              </div>
              <div className="scene__visual">
                <Phone {...s.phone} />
                <Note who={s.note.who} time={s.time}>
                  {s.note.text}
                </Note>
              </div>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}

const STEPS = {
  tr: [
    {n: '1', title: 'Menünüzü gönderin', body: 'Fotoğraf, PDF ya da Excel; çekmecede ne varsa. WhatsApp’tan yollayın.', time: '≈ 2 dakika'},
    {n: '2', title: 'Biz kurarız', body: 'Kategoriler, açıklamalar, çeviriler, logonuz ve baskıya hazır QR dosyası.', time: 'Birkaç gün'},
    {n: '3', title: 'Son söz sizde', body: 'Önizlemeyi kontrol edin, onaylayın; menü yayına girer.', time: 'Ne zaman isterseniz'},
  ],
  en: [
    {n: '1', title: 'Send your menu', body: 'A photo, PDF or Excel file; whatever you have in the drawer. Send it on WhatsApp.', time: '≈ 2 minutes'},
    {n: '2', title: 'We set it up', body: 'Categories, descriptions, translations, your logo and a print-ready QR file.', time: 'A few days'},
    {n: '3', title: 'You have the last word', body: 'Check the preview and approve it; the menu goes live.', time: 'Whenever you like'},
  ],
};

const WAITER = {
  tr: {
    before: ['Menüleri getirip toplamak', '“Bunun içinde ne var?”', '“Maalesef bitti”', 'Alerjen için mutfağa koşmak', 'Turist masasına tercüme'],
    after: ['Güler yüzlü karşılama', 'İştah açan öneri', 'Siparişi almak', 'Tabağı sunmak', 'Masanın keyfiyle ilgilenmek'],
  },
  en: {
    before: ['Handing out and collecting menus', '“What’s in this?”', '“Sorry, that’s sold out”', 'Running to the kitchen about allergens', 'Translating for tourist tables'],
    after: ['A warm welcome', 'A tempting recommendation', 'Taking the order', 'Presenting the plate', 'Looking after the table'],
  },
};

function HowItWorks() {
  const l = useL();
  const lang = useLang();
  return (
    <section className="section band" id="nasil-calisir" aria-labelledby="nasil-title">
      <div className="container">
        <p className="course-label">🧅 {l('Ön hazırlık', 'Mise en place')}</p>
        <h2 id="nasil-title">
          {l(<>Siz mutfağı yönetin. <mark>Hazırlığı biz yaparız.</mark></>, <>You run the kitchen. <mark>We do the prep.</mark></>)}
        </h2>
        <ol className="steps">
          {STEPS[lang].map((s) => (
            <li key={s.n} className="step card">
              <span className="step__n num" aria-hidden="true">{s.n}</span>
              <h3>{s.title}</h3>
              <p>{s.body}</p>
              <p className="step__time">{s.time}</p>
            </li>
          ))}
        </ol>
        <div className="waiter">
          <div className="card">
            <h3>{l('Menünün üstlendiği', 'What the menu takes over')}</h3>
            <ul className="ticks is-cross">
              {WAITER[lang].before.map((w) => (
                <li key={w}>{w}</li>
              ))}
            </ul>
          </div>
          <div className="card is-ink">
            <h3>{l('Garsonunuza kalan', 'What your waiter keeps')}</h3>
            <ul className="ticks">
              {WAITER[lang].after.map((w) => (
                <li key={w}>{w}</li>
              ))}
            </ul>
          </div>
        </div>
        <p className="caption">
          {l('Siparişi yine garsonunuz alır. Misafirperverlik bir butona sığmaz.', 'Your waiter still takes the order. Hospitality doesn’t fit in a button.')}
        </p>
      </div>
    </section>
  );
}

const NO_LONGER = {
  tr: [
    'Misafirin indirmesi gereken uygulama.',
    'Sattığınız hiçbir şeyden komisyon.',
    'Yeni POS, tablet ya da donanım.',
    'Her zamda yeniden matbaa faturası.',
    'Menüyü elle baştan yazmak.',
    'Ekibe eğitim. Herkes alıştığı gibi çalışır.',
  ],
  en: [
    'An app your guests have to download.',
    'Commission on anything you sell.',
    'A new POS, tablet or hardware.',
    'A new print bill every time prices go up.',
    'Retyping the menu by hand.',
    'Staff training. Everyone works the way they’re used to.',
  ],
};

function NoLonger() {
  const l = useL();
  const lang = useLang();
  return (
    <section className="section" aria-labelledby="gerek-title">
      <div className="container">
        <p className="course-label">🥗 {l('Yanında ne gider', 'On the side')}</p>
        <h2 id="gerek-title">{l('Artık gerek olmayan şeyler.', 'Things you no longer need.')}</h2>
        <ul className="nolonger">
          {NO_LONGER[lang].map((n) => (
            <li key={n} className="card">
              <span className="nolonger__tag">{l('Yok', 'None')}</span>
              <p>{n}</p>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}

const VENUES = {
  tr: [
    {emoji: '🐟', title: 'Meyhaneler ve balıkçılar', line: 'Her akşam değişen meze ve balık listesi.', body: 'Biten mezeyi tek dokunuşla gizleyin, günün balığını fiyatıyla ekleyin.'},
    {emoji: '☕', title: 'Kafeler ve kahve dükkânları', line: 'Sezon içecekleri, her dilde.', body: 'Yeni içeceği kapıyı açmadan ekleyin; turist masası kendi dilinde okusun.'},
    {emoji: '🥐', title: 'Fırınlar ve pastaneler', line: '9.40’ta poğaça bitti mi?', body: 'Biten ürünü gizleyin; kimse olmayanı istemesin.'},
    {emoji: '🍽️', title: 'Restoranlar ve lokantalar', line: 'Günün yemekleri, baskı derdi yok.', body: 'Öğle ve akşam menüsü, alerjenler ve şarap listesi tek yerde.'},
    {emoji: '🏨', title: 'Oteller ve oda servisi', line: 'Her noktaya bir menü.', body: 'Lobi bar, havuz, oda servisi ve kahvaltı için ayrı menü ve ayrı QR kod.'},
    {emoji: '🏖️', title: 'Beach club ve sezonluk işletmeler', line: 'Sezon açılışında hazır.', body: 'Kokteyller, dondurmalar ve gün batımı menüsü; tek kod, yeniden baskı yok.'},
  ],
  en: [
    {emoji: '🐟', title: 'Meyhanes and fish restaurants', line: 'A meze and fish list that changes every evening.', body: 'Hide a sold-out meze with one tap and add the catch of the day with its price.'},
    {emoji: '☕', title: 'Cafés and coffee shops', line: 'Seasonal drinks, in every language.', body: 'Add a new drink before you open the doors; tourist tables read it in their own language.'},
    {emoji: '🥐', title: 'Bakeries and patisseries', line: 'Pastries gone by 9.40?', body: 'Hide what’s sold out so nobody asks for it.'},
    {emoji: '🍽️', title: 'Restaurants and lokantas', line: 'Daily dishes, no printing hassle.', body: 'Lunch and dinner menus, allergens and the wine list in one place.'},
    {emoji: '🏨', title: 'Hotels and room service', line: 'A menu for every outlet.', body: 'Separate menus and QR codes for the lobby bar, pool, room service and breakfast.'},
    {emoji: '🏖️', title: 'Beach clubs and seasonal venues', line: 'Ready for opening day.', body: 'Cocktails, ice cream and the sunset menu; one code, no reprints.'},
  ],
};

function Venues() {
  const l = useL();
  const lang = useLang();
  return (
    <section className="section band" id="kimler-icin" aria-labelledby="kimler-title">
      <div className="container">
        <p className="course-label">🥂 {l('Fasıl', 'Who it’s for')}</p>
        <h2 id="kimler-title">{l('Menüsü tabelasından sık değişen yerler.', 'Places whose menu changes more often than their sign.')}</h2>
        <ul className="venues">
          {VENUES[lang].map((v) => (
            <li key={v.title} className="card">
              <span className="venue__emoji" aria-hidden="true">{v.emoji}</span>
              <h3>{v.title}</h3>
              <p className="venue__line">{v.line}</p>
              <p>{v.body}</p>
            </li>
          ))}
        </ul>
        <figure className="photo">
          <img
            src="/photos/terrace-sunset.webp"
            alt={l('Gün batımında kurulmuş masalarıyla bir restoran salonu', 'A restaurant terrace with tables set at sunset')}
            width="1600"
            height="1181"
            loading="lazy"
          />
        </figure>
      </div>
    </section>
  );
}

const FEATURE_GROUPS = {
  tr: [
    {title: 'Menünüz', items: ['Fotoğraflı ürünler ve açıklamalar', 'Mekânınıza uygun hazır temalar, logonuz ve renkleriniz', 'Sınırsız ürün ve kategori', 'Günün ürünü ve öne çıkanlar']},
    {title: 'Gününüz', items: ['Fiyat ve ürün güncellemesi', 'Biten ürünü tek dokunuşla gizleme', 'İsterseniz değişikliği WhatsApp’tan biz yaparız', 'Baskıya hazır QR kod dosyaları']},
    {title: 'Misafirleriniz', items: ['Birden çok dil', 'Alerjen, içerik ve diyet etiketleri', 'Wi-Fi, telefon, Instagram ve yol tarifi', 'Uygulama ve üyelik yok']},
    {title: 'İşletmeniz', items: ['Masa, şube ve nokta başına ayrı QR', 'Google Haritalar’da menü linki', 'Tek adres; kod hiç değişmez', 'Komisyon yok, POS değişmez']},
  ],
  en: [
    {title: 'Your menu', items: ['Dishes with photos and descriptions', 'Ready-made themes to match your venue, with your logo and colours', 'Unlimited dishes and categories', 'Dish of the day and highlights']},
    {title: 'Your day', items: ['Price and dish updates', 'Hide sold-out dishes with one tap', 'Or send changes on WhatsApp and we make them', 'Print-ready QR code files']},
    {title: 'Your guests', items: ['Several languages', 'Allergen, ingredient and diet labels', 'Wi-Fi, phone, Instagram and directions', 'No app, no sign-up']},
    {title: 'Your business', items: ['A separate QR per table, branch or outlet', 'Menu link on Google Maps', 'One address; the code never changes', 'No commission, keep your POS']},
  ],
};

function Features() {
  const l = useL();
  const lang = useLang();
  return (
    <section className="section" id="ozellikler" aria-labelledby="ozellikler-title">
      <div className="container">
        <p className="course-label">🐟 {l('Ana yemek', 'Main course')}</p>
        <h2 id="ozellikler-title">
          {l(<>Bu menü, <mark>sadece bir menü değil.</mark></>, <>This menu is <mark>more than a menu.</mark></>)}
        </h2>
        <div className="features">
          {FEATURE_GROUPS[lang].map((g) => (
            <div key={g.title} className="card">
              <h3>{g.title}</h3>
              <ul className="ticks">
                {g.items.map((i) => (
                  <li key={i}>{i}</li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

function WebsiteTeaser() {
  const l = useL();
  return (
    <section className="section" aria-labelledby="web-title">
      <div className="container webteaser card">
        <div>
          <p className="course-label">🍇 {l('Tatlı', 'Dessert')}</p>
          <h2 id="web-title">
            {l(<>Menünüzün yanında <mark>bir de web siteniz olsun.</mark></>, <>Next to your menu, <mark>a website of your own.</mark></>)}
          </h2>
          <p className="lead">
            {l(
              'Telefonda kusursuz açılan, QR menünüzle bağlı, Google’da bulunan sade bir site. Aynı ekip, aynı WhatsApp hattı.',
              'A simple site that opens perfectly on phones, links to your QR menu and can be found on Google. Same team, same WhatsApp line.',
            )}
          </p>
        </div>
        <ul className="ticks">
          <li>{l('Menü düğmesi QR menünüzü açar', 'The menu button opens your QR menu')}</li>
          <li>{l('Adres, harita, saatler ve telefon', 'Address, map, opening hours and phone')}</li>
          <li>{l('Kendi fotoğraflarınızla', 'With your own photos')}</li>
          <li>{l('Birden çok dilde', 'In several languages')}</li>
        </ul>
        <Link className="textlink" to="/web-sitesi">{l('Web sitesi kurulumunu inceleyin →', 'See website setup →')}</Link>
      </div>
    </section>
  );
}

function Tools() {
  const l = useL();
  return (
    <section className="section band" id="araclar" aria-labelledby="araclar-title">
      <div className="container">
        <p className="course-label">🍉 {l('Meyve tabağı · ikramımızdır', 'Fruit plate · on the house')}</p>
        <h2 id="araclar-title">{l('Ücretsiz araçlar. Üyelik yok.', 'Free tools. No sign-up.')}</h2>
        <ul className="tools">
          <li className="card">
            <span className="venue__emoji" aria-hidden="true">🔳</span>
            <h3>{l('QR kod oluşturucu', 'QR code generator')}</h3>
            <p>
              {l(
                'Her link ya da metin için QR kod. Renk seçin, SVG veya PNG indirin. Kodun süresi dolmaz.',
                'A QR code for any link or text. Pick a colour, download SVG or PNG. The code never expires.',
              )}
            </p>
            <Link className="textlink" to="/araclar/qr-kod-olusturucu">{l('Kod oluştur →', 'Create a code →')}</Link>
          </li>
          <li className="card">
            <span className="venue__emoji" aria-hidden="true">📶</span>
            <h3>{l('Wi-Fi QR oluşturucu', 'Wi-Fi QR generator')}</h3>
            <p>
              {l(
                'Misafir şifreyi sormasın: okutunca telefon Wi-Fi’ye bağlansın. Masa kartına basın.',
                'No more asking for the password: scan and the phone joins your Wi-Fi. Print it on a table card.',
              )}
            </p>
            <Link className="textlink" to="/araclar/wifi-qr-kod-olusturucu">{l('Wi-Fi kodu oluştur →', 'Create a Wi-Fi code →')}</Link>
          </li>
          <li className="card">
            <span className="venue__emoji" aria-hidden="true">📍</span>
            <h3>{l('Google Haritalar’da menü', 'Your menu on Google Maps')}</h3>
            <p>
              {l(
                'Haritada eski fotoğraf yerine güncel menünüz görünsün. Adım adım rehber.',
                'Show your current menu on the map instead of an old photo. A step-by-step guide.',
              )}
            </p>
            <Link className="textlink" to="/yardim/google-haritalarda-menu">{l('Rehberi oku →', 'Read the guide →')}</Link>
          </li>
        </ul>
      </div>
    </section>
  );
}

function Bill() {
  const l = useL();
  return (
    <section className="section" id="hesap" aria-labelledby="hesap-title">
      <div className="container bill">
        <div>
          <p className="course-label">🧾 {l('Hesap', 'The bill')}</p>
          <h2 id="hesap-title">
            {l(<>Hesap geldiğinde <mark>sürpriz yok.</mark></>, <>When the bill comes, <mark>no surprises.</mark></>)}
          </h2>
          <p className="lead">
            {l(
              'Fiyatı menünüzü gördükten sonra, aynı gün ve yazılı olarak söyleriz. Kurulumdan sonra çıkan gizli kalem yoktur.',
              'We quote in writing, on the same day, once we have seen your menu. No hidden items appear after setup.',
            )}
          </p>
          <div className="actions">
            <Button
              label={l('Fiyat alın', 'Get a quote')}
              variant="primary"
              size="lg"
              href={whatsapp(l('Merhaba, Likya Menü için fiyat almak istiyorum.', 'Hello, I would like a quote for Likya Menü.'))}
              target="_blank"
              rel="noopener noreferrer"
            />
          </div>
        </div>
        <div className="receipt" aria-label={l('Fiyatı belirleyenler', 'What sets the price')}>
          <p className="receipt__head">{l('ADİSYON', 'BILL')} · Likya Menü</p>
          <ul>
            <li><span>{l('Menünün büyüklüğü', 'Size of the menu')}</span><span>{l('ürün sayısı', 'number of dishes')}</span></li>
            <li><span>{l('Dil sayısı', 'Number of languages')}</span><span>TR + …</span></li>
            <li><span>{l('Şube ve nokta sayısı', 'Branches and outlets')}</span><span>{l('QR başına', 'per QR')}</span></li>
          </ul>
          <p className="receipt__sub">{l('Hep dahil', 'Always included')}</p>
          <ul>
            <li><span>{l('Kurulum ve çeviri', 'Setup and translation')}</span><span>✓</span></li>
            <li><span>{l('Baskıya hazır QR dosyası', 'Print-ready QR file')}</span><span>✓</span></li>
            <li><span>{l('Panel ve WhatsApp desteği', 'Panel and WhatsApp support')}</span><span>✓</span></li>
            <li><span>{l('Komisyon', 'Commission')}</span><span>₺0</span></li>
            <li><span>{l('Hazır menü temaları', 'Ready-made menu themes')}</span><span>✓</span></li>
          </ul>
          <p className="receipt__sub">{l('İsteğe bağlı', 'Optional')}</p>
          <ul>
            <li><span>{l('Mekânınıza özel menü tasarımı', 'A menu design made for your venue')}</span><span>{l('ayrıca fiyatlandırılır', 'quoted separately')}</span></li>
          </ul>
          <p className="receipt__foot">{l('Afiyet olsun.', 'Enjoy your meal.')}</p>
        </div>
      </div>
    </section>
  );
}

function About() {
  const l = useL();
  return (
    <section className="section band" id="hakkimizda" aria-labelledby="hakkimizda-title">
      <div className="container about">
        <div>
          <p className="course-label">🫖 {l('Mutfaktan', 'From the kitchen')}</p>
          <h2 id="hakkimizda-title">{l('Size cevap veren kişi, menüyü kuran kişidir.', 'The person who answers you is the person who builds your menu.')}</h2>
        </div>
        <div className="about__text">
          <p>
            {l(
              'Likya Menü, Kemer’de kurulan bağımsız dijital ürün stüdyosu Likya Studios’un ürünüdür. Büyük bir çağrı merkezi değiliz; menünüzü kuran ekip WhatsApp’ta size yazan ekiptir.',
              'Likya Menü is made by Likya Studios, an independent digital product studio founded in Kemer. We are not a big call centre; the team that builds your menu is the team that writes to you on WhatsApp.',
            )}
          </p>
          <p>
            {l(
              'Yöntemimiz basit: siz önünüzdeki engeli söylersiniz, biz kaldırırız. Bir sonraki işletme ona hiç takılmaz.',
              'Our method is simple: you tell us what is in your way and we remove it. The next venue never runs into it.',
            )}
          </p>
          <Link className="textlink" to="/blog">{l('Blogumuzdan yazılar →', 'From our blog (in Turkish) →')}</Link>
        </div>
      </div>
    </section>
  );
}

function Questions() {
  const l = useL();
  const lang = useLang();
  return (
    <section className="section" aria-labelledby="sss-title">
      <div className="container split">
        <div className="split__text">
          <p className="course-label">☕ {l('Türk kahvesi', 'Turkish coffee')}</p>
          <h2 id="sss-title">{l('Net cevaplar.', 'Straight answers.')}</h2>
          <Link className="textlink" to="/sss">{l('Tüm soruları görün →', 'See all questions →')}</Link>
        </div>
        <CollapsibleGroup type="single" hasDividers density="spacious">
          {homeFaq(lang).map((f) => (
            <Collapsible key={f.q} value={f.q} trigger={<span className="faq__q">{f.q}</span>} defaultIsOpen={false}>
              <p className="faq__a">{f.a}</p>
            </Collapsible>
          ))}
        </CollapsibleGroup>
      </div>
    </section>
  );
}

function Contact() {
  const l = useL();
  const [form, setForm] = useState({name: '', venue: '', city: '', message: ''});
  const set = (k: keyof typeof form) => (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => setForm({...form, [k]: e.target.value});
  function send(e: FormEvent) {
    e.preventDefault();
    const text = [
      l('Merhaba, Likya Menü hakkında yazıyorum.', 'Hello, I am writing about Likya Menü.'),
      form.name && `${l('Ad', 'Name')}: ${form.name}`,
      form.venue && `${l('İşletme', 'Venue')}: ${form.venue}`,
      form.city && `${l('Şehir', 'City')}: ${form.city}`,
      form.message,
    ]
      .filter(Boolean)
      .join('\n');
    window.open(whatsapp(text), '_blank', 'noopener');
  }
  const optional = <span className="optional">{l('(isteğe bağlı)', '(optional)')}</span>;
  return (
    <section className="section band" id="iletisim" aria-labelledby="iletisim-title">
      <div className="container contact">
        <div>
          <p className="course-label">✉️ {l('İletişim', 'Contact')}</p>
          <h2 id="iletisim-title">{l('Bize yazın. Cevap veriyoruz.', 'Write to us. We answer.')}</h2>
          <p className="lead">
            {l(
              'Mesajınız WhatsApp’ta açılır; göndermeden önce görürsünüz. Genellikle aynı gün dönüyoruz.',
              'Your message opens in WhatsApp, so you see it before sending. We usually reply the same day, in Turkish or English.',
            )}
          </p>
          <ul className="contact__ways">
            <li>
              <strong>WhatsApp</strong>
              <a href={whatsapp(l(DEMO_TR, DEMO_EN))} target="_blank" rel="noopener noreferrer">{PHONE_DISPLAY}</a>
            </li>
            <li>
              <strong>{l('E-posta', 'Email')}</strong>
              <a href={EMAIL}>{EMAIL_ADDRESS}</a>
            </li>
          </ul>
        </div>
        <form className="form card" onSubmit={send}>
          <label>
            {l('Adınız', 'Your name')}
            <input value={form.name} onChange={set('name')} autoComplete="name" />
          </label>
          <label>
            {l('İşletme adı', 'Venue name')} {optional}
            <input value={form.venue} onChange={set('venue')} autoComplete="organization" />
          </label>
          <label>
            {l('Şehir', 'City')} {optional}
            <input value={form.city} onChange={set('city')} autoComplete="address-level2" />
          </label>
          <label>
            {l('Size nasıl yardımcı olabiliriz?', 'How can we help?')}
            <textarea value={form.message} onChange={set('message')} rows={4} required />
          </label>
          <Button label={l('WhatsApp’ta aç', 'Open in WhatsApp')} variant="primary" size="lg" type="submit" />
          <p className="caption">
            {l('Bilgileriniz bu sitede saklanmaz; yalnızca WhatsApp mesajınıza yazılır.', 'Nothing is stored on this site; your details only go into your WhatsApp message.')}
          </p>
        </form>
      </div>
    </section>
  );
}

function Closing() {
  const l = useL();
  return (
    <section className="closing" aria-labelledby="closing-title">
      <div className="container closing__inner">
        <p className="closing__sign" aria-hidden="true">
          <span>{l('AÇIK', 'OPEN')}</span>
          <span className="is-off">{l('KAPALI', 'CLOSED')}</span>
        </p>
        <Note who={l('Kulak misafiri', 'Overheard')} time="00.10">
          {l('— Yarın kahvaltıya da gelsek mi? — Menüsü telefonumda, bakarız.', '— Shall we come back for breakfast tomorrow? — The menu’s on my phone, let’s see.')}
        </Note>
        <h2 id="closing-title">{l('Siz evdesiniz. Menünüz hâlâ çalışıyor.', 'You’re home. Your menu is still working.')}</h2>
        <p className="lead">
          {l(
            'Gece yarısı menüyü yeniden yazmak yapılacaklar listenizde olmasın. Menünüzü gönderin, kurulumu konuşalım.',
            'Rewriting the menu at midnight shouldn’t be on your to-do list. Send us your menu and let’s talk about setup.',
          )}
        </p>
        <div className="actions">
          <Button label={l('WhatsApp’tan yazın', 'Message us on WhatsApp')} variant="primary" size="lg" href={whatsapp(l(DEMO_TR, DEMO_EN))} target="_blank" rel="noopener noreferrer" />
          <a className="closing__mail" href={EMAIL}>{l('ya da e-posta gönderin', 'or send an email')}</a>
        </div>
      </div>
    </section>
  );
}

export function Home() {
  return (
    <>
      <Hero />
      <Demo />
      <Evening />
      <HowItWorks />
      <NoLonger />
      <Venues />
      <Features />
      <WebsiteTeaser />
      <Tools />
      <Bill />
      <About />
      <Questions />
      <Contact />
      <Closing />
    </>
  );
}
