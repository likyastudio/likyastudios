import {Button} from '@astryxdesign/core/Button';
import {Collapsible, CollapsibleGroup} from '@astryxdesign/core/Collapsible';
import {PageHead} from '../layout';
import {Link, useL, useLang} from '../router';
import {whatsapp} from '../site';

const CONTENT = {
  tr: {
    includes: [
      {emoji: '📱', title: 'Telefonda önce', body: 'Misafirlerin çoğu sitenize telefondan gelir. Sayfa önce telefonda kusursuz açılacak şekilde tasarlanır.'},
      {emoji: '🍽️', title: 'Menünüzle bağlı', body: 'Sitedeki “Menü” düğmesi QR menünüzün aynısını açar. Fiyatı bir yerde değiştirirsiniz, her yerde doğru olur.'},
      {emoji: '📍', title: 'Yol tarifi ve iletişim', body: 'Adres, harita, çalışma saatleri, telefon ve WhatsApp tek dokunuşla.'},
      {emoji: '📸', title: 'Fotoğraflarınızla', body: 'Mekânınızın ve tabaklarınızın kendi fotoğrafları. İnternetten bulunmuş görsel kullanmayız.'},
      {emoji: '🔎', title: 'Google’da bulunur', body: 'Sayfa başlıkları, açıklamalar ve Google İşletme Profilinize bağlantı düzgün kurulur.'},
      {emoji: '🌍', title: 'Misafirin dilinde', body: 'Menünüz gibi siteniz de birden çok dilde olabilir.'},
    ],
    steps: [
      {n: '1', title: 'Tanışalım', body: 'İşletmenizi, misafirlerinizi ve elinizdeki fotoğraf ve metinleri WhatsApp’tan konuşuruz.'},
      {n: '2', title: 'Taslak', body: 'Sayfanın ilk hâlini hazırlar, önizleme linki göndeririz.'},
      {n: '3', title: 'Düzeltme', body: 'İstediğiniz değişiklikleri yaparız. Son söz sizde.'},
      {n: '4', title: 'Yayın', body: 'Alan adınıza bağlar, yayına alırız. Menü linkinizi Google’a ekleriz.'},
    ],
    faq: [
      {q: 'Alan adım yok, sorun olur mu?', a: 'Olmaz. Uygun bir alan adı seçmenize ve almanıza yardım ederiz. Alan adı işletmenizin adına kayıtlı olur.'},
      {q: 'Zaten bir sitem var. Menüyü ona ekleyebilir misiniz?', a: 'Evet. Sadece QR menü kurup mevcut sitenize “Menü” bağlantısı olarak ekleyebiliriz.'},
      {q: 'Kapsam ve fiyat nasıl belirleniyor?', a: 'Sayfa sayısına, dil sayısına ve içeriğin hazır olup olmamasına göre. İhtiyacınızı konuştuktan sonra yazılı teklif veririz; teklifte neyin dahil olduğu açıkça yazar.'},
      {q: 'Siteyi sonra kim günceller?', a: 'Menü değişikliklerini panelden siz yaparsınız. Sitedeki metin ve fotoğraf değişikliklerini WhatsApp’tan yazarsınız, biz yaparız.'},
    ],
  },
  en: {
    includes: [
      {emoji: '📱', title: 'Phone first', body: 'Most guests reach your site from a phone. The page is designed to open perfectly on phones first.'},
      {emoji: '🍽️', title: 'Linked to your menu', body: 'The site’s “Menu” button opens the same QR menu. Change a price in one place and it is right everywhere.'},
      {emoji: '📍', title: 'Directions and contact', body: 'Address, map, opening hours, phone and WhatsApp, one tap away.'},
      {emoji: '📸', title: 'With your photos', body: 'Your own photos of your venue and your plates. We don’t use images found on the internet.'},
      {emoji: '🔎', title: 'Found on Google', body: 'Page titles, descriptions and the link to your Google Business Profile are set up properly.'},
      {emoji: '🌍', title: 'In your guest’s language', body: 'Like your menu, your site can be in several languages.'},
    ],
    steps: [
      {n: '1', title: 'Get to know you', body: 'We talk on WhatsApp about your venue, your guests and the photos and texts you have.'},
      {n: '2', title: 'Draft', body: 'We prepare the first version of the page and send you a preview link.'},
      {n: '3', title: 'Revisions', body: 'We make the changes you want. You have the last word.'},
      {n: '4', title: 'Launch', body: 'We connect it to your domain and put it live. We add your menu link to Google.'},
    ],
    faq: [
      {q: 'I don’t have a domain name. Is that a problem?', a: 'No. We help you choose and buy a suitable domain. It is registered in your business’s name.'},
      {q: 'I already have a website. Can you add the menu to it?', a: 'Yes. We can set up just the QR menu and add it to your existing site as a “Menu” link.'},
      {q: 'How are the scope and price set?', a: 'By the number of pages and languages and whether the content is ready. After we talk about what you need, we send a written quote that states clearly what is included.'},
      {q: 'Who updates the site afterwards?', a: 'You make menu changes from the panel. For text and photo changes on the site, message us on WhatsApp and we make them.'},
    ],
  },
};

export function WebsitePage() {
  const l = useL();
  const c = CONTENT[useLang()];
  const wa = whatsapp(
    l('Merhaba, işletmem için web sitesi kurulumu hakkında bilgi almak istiyorum.', 'Hello, I would like information about a website for my venue.'),
  );
  return (
    <>
      <PageHead
        eyebrow={l('🍇 Tatlı · Web sitesi kurulumu', '🍇 Dessert · Website setup')}
        title={l(<>Menünüzün yanında <mark>bir de web siteniz olsun.</mark></>, <>Next to your menu, <mark>a website of your own.</mark></>)}
        lead={l(
          'Restoranınız, kafeniz ya da oteliniz için sade, hızlı ve telefonda kusursuz açılan bir web sitesi. QR menünüzle aynı yerden, aynı ekiple.',
          'A simple, fast website for your restaurant, café or hotel that opens perfectly on phones. From the same place and the same team as your QR menu.',
        )}
      >
        <div className="actions">
          <Button label={l('WhatsApp’tan konuşalım', 'Talk to us on WhatsApp')} variant="primary" size="lg" href={wa} target="_blank" rel="noopener noreferrer" />
          <Link className="textlink" to="/#nasil-calisir">{l('QR menü nasıl kuruluyor?', 'How is the QR menu set up?')}</Link>
        </div>
      </PageHead>
      <section className="section" aria-labelledby="web-icerik">
        <div className="container">
          <h2 id="web-icerik">{l('Sitenizde neler olur?', 'What’s on your site?')}</h2>
          <ul className="venues">
            {c.includes.map((i) => (
              <li key={i.title} className="card">
                <span className="venue__emoji" aria-hidden="true">{i.emoji}</span>
                <h3>{i.title}</h3>
                <p>{i.body}</p>
              </li>
            ))}
          </ul>
        </div>
      </section>
      <section className="section band" aria-labelledby="web-adimlar">
        <div className="container">
          <h2 id="web-adimlar">{l('Dört adımda yayında.', 'Live in four steps.')}</h2>
          <ol className="steps is-four">
            {c.steps.map((s) => (
              <li key={s.n} className="step card">
                <span className="step__n num" aria-hidden="true">{s.n}</span>
                <h3>{s.title}</h3>
                <p>{s.body}</p>
              </li>
            ))}
          </ol>
        </div>
      </section>
      <section className="section" aria-labelledby="web-sss">
        <div className="container split">
          <div className="split__text">
            <h2 id="web-sss">{l('Web sitesi hakkında sorular', 'Questions about websites')}</h2>
            <Link className="textlink" to="/sss">{l('Tüm sorular →', 'All questions →')}</Link>
          </div>
          <CollapsibleGroup type="single" hasDividers density="spacious">
            {c.faq.map((f) => (
              <Collapsible key={f.q} value={f.q} trigger={<span className="faq__q">{f.q}</span>} defaultIsOpen={false}>
                <p className="faq__a">{f.a}</p>
              </Collapsible>
            ))}
          </CollapsibleGroup>
        </div>
      </section>
      <section className="section">
        <div className="container askband card">
          <h2>{l('Menü mü, site mi, ikisi birden mi? Konuşalım.', 'A menu, a website or both? Let’s talk.')}</h2>
          <Button label={l('WhatsApp’tan yazın', 'Message us on WhatsApp')} variant="primary" size="lg" href={wa} target="_blank" rel="noopener noreferrer" />
        </div>
      </section>
    </>
  );
}
