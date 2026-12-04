// Real-world values match likyastudios.live (src/data/legal.ts there).
export const LEGAL_ENTITY_NAME = 'Erkan Kaplan';
export const CONTACT_LOCATION = 'Kemer, Antalya, Türkiye';
export const CONTACT_EMAIL = 'likyastudios@gmail.com';
export const LAST_UPDATED = '4 Aralık 2026';

export type LegalDoc = {
  slug: string;
  title: string;
  description: string;
  sections: {title: string; paragraphs: string[]; items?: string[]}[];
};

export const LEGAL_DOCS: LegalDoc[] = [
  {
    slug: 'gizlilik-politikasi',
    title: 'Gizlilik Politikası',
    description: 'likya.studio sitesinde hangi bilgilerin işlendiğini ve haklarınızı açıklar.',
    sections: [
      {title: 'Kapsam ve veri sorumlusu', paragraphs: [`Bu politika, Likya Studios’un ürünü Likya Menü’nün tanıtım sitesi likya.studio için geçerlidir. Veri sorumlusu ${LEGAL_ENTITY_NAME}; iletişim konumu ${CONTACT_LOCATION}, e-posta ${CONTACT_EMAIL}.`]},
      {title: 'Sitede toplanan bilgiler', paragraphs: ['Bu sitede üyelik, iletişim formu, analitik ya da reklam betiği yoktur. Sitenin kendisi kişisel veri toplamaz.', 'Ücretsiz QR ve Wi-Fi QR araçlarına yazdığınız bilgiler yalnızca tarayıcınızda işlenir; sunucuya gönderilmez ve saklanmaz.']},
      {title: 'Barındırma kayıtları', paragraphs: ['Site Cloudflare altyapısında barındırılır. Cloudflare, güvenlik ve hizmetin sunulması için IP adresi gibi teknik bağlantı bilgilerini kendi koşulları çerçevesinde işleyebilir; bu veriler yurt dışında işlenebilir.']},
      {title: 'WhatsApp ve e-posta ile iletişim', paragraphs: ['“Demo iste” ve iletişim bağlantıları WhatsApp’ı veya e-posta uygulamanızı açar. Gönderdiğiniz mesajlar ilgili hizmetin koşullarına tabidir; biz bu mesajları yalnızca talebinizi yanıtlamak ve hizmeti sunmak için kullanırız ve talep sonuçlandıktan sonra gereğinden uzun saklamayız.']},
      {title: 'Haklarınız', paragraphs: [`6698 sayılı KVKK’nın 11. maddesindeki haklarınızı kullanmak için ${CONTACT_EMAIL} adresine yazabilirsiniz.`]},
    ],
  },
  {
    slug: 'cerez-politikasi',
    title: 'Çerez Politikası',
    description: 'likya.studio sitesinin çerez ve tarayıcı depolaması kullanımı.',
    sections: [
      {title: 'Kullanılan çerezler', paragraphs: ['Bu site analitik, reklam veya pazarlama çerezi kullanmaz; bu yüzden çerez onay penceresi göstermez. Dil seçiminiz çerezde değil, sayfa adresinde (/en) tutulur.']},
      {title: 'Zorunlu teknik kayıtlar', paragraphs: ['Barındırma sağlayıcımız Cloudflare, sitenin güvenli sunulması ve kötüye kullanımın önlenmesi için zorunlu teknik çerezler veya benzeri kayıtlar kullanabilir.']},
      {title: 'Yazı tipleri', paragraphs: ['Yazı tipleri Google Fonts üzerinden yüklenir. Bu sırada tarayıcınız Google’a bağlanır ve IP adresiniz gibi teknik bilgiler onlara iletilir.']},
      {title: 'İletişim', paragraphs: [`Sorularınız için ${CONTACT_EMAIL}.`]},
    ],
  },
  {
    slug: 'kullanim-kosullari',
    title: 'Kullanım Koşulları',
    description: 'likya.studio sitesinin ve ücretsiz araçların kullanım koşulları.',
    sections: [
      {title: 'Hakkında', paragraphs: [`Likya Menü, ${LEGAL_ENTITY_NAME} tarafından Kemer, Antalya’dan yürütülen Likya Studios’un ürünüdür. Bu koşullar likya.studio sitesinin kullanımını düzenler. Menü hizmetinin kapsamı ve ücreti her işletmeyle ayrıca yazılı olarak belirlenir.`]},
      {title: 'Sitedeki örnekler', paragraphs: ['Sitedeki örnek menü, işletme adı ve fiyatlar temsilîdir; gerçek bir işletmeye ait değildir.']},
      {title: 'Ücretsiz araçlar', paragraphs: ['QR kod ve Wi-Fi QR oluşturucular olduğu gibi sunulur. Oluşturduğunuz kodu basmadan önce farklı cihazlarla denemeniz önerilir. Kodun içine yazdığınız içerikten siz sorumlusunuz.']},
      {title: 'Fikri mülkiyet', paragraphs: ['Likya markası, logo, tasarım ve metinler Likya Studios’a aittir; yazılı izin olmadan ticari amaçla kopyalanamaz.']},
      {title: 'Sorumluluk', paragraphs: ['İçeriği doğru tutmaya çalışırız; blog yazıları genel bilgilendirme amaçlıdır ve hukuki veya mali danışmanlık yerine geçmez. Emredici tüketici hükümleri saklıdır.']},
      {title: 'Uygulanacak hukuk', paragraphs: ['Bu koşullar Türkiye Cumhuriyeti hukukuna tabidir.']},
    ],
  },
  {
    slug: 'hizmet-iptali-ve-iade',
    title: 'Hizmet İptali ve İade',
    description: 'Likya Menü ve web sitesi kurulum hizmetlerinde iptal ve iade koşullarının nasıl belirlendiği.',
    sections: [
      {title: 'Koşullar yazılı teklifte yer alır', paragraphs: ['Likya Menü QR menü ve web sitesi kurulumu her işletme için ayrı kapsamla sunulur. Hizmetin kapsamı, ücreti, ödeme zamanı ile iptal ve iade koşulları, işe başlamadan önce size gönderdiğimiz yazılı teklifte açıkça belirtilir. Teklifi onaylamadan herhangi bir ücret alınmaz.']},
      {title: 'İptal talebi', paragraphs: [`İptal talebinizi ${CONTACT_EMAIL} adresine ya da WhatsApp hattımıza yazılı olarak iletebilirsiniz. Talebiniz, onayladığınız teklifteki koşullara göre değerlendirilir ve size yazılı olarak yanıt verilir.`]},
      {title: 'Menünüz ve verileriniz', paragraphs: ['Hizmet sona erdiğinde, talep ederseniz menü içeriğinizi (ürünler, fiyatlar, açıklamalar ve çeviriler) size dosya olarak teslim ederiz. Alan adınız size aittir ve sizin adınıza kayıtlı kalır.']},
      {title: 'Yasal haklar', paragraphs: ['Bu sayfa, yürürlükteki mevzuattan doğan ve sözleşmeyle sınırlandırılamayan haklarınızı ortadan kaldırmaz.']},
    ],
  },
  {
    slug: 'erisilebilirlik',
    title: 'Erişilebilirlik Bildirgesi',
    description: 'Likya Menü sitesini ve menülerini herkes için kullanılabilir tutma yaklaşımımız.',
    sections: [
      {title: 'Hedefimiz', paragraphs: ['Siteyi WCAG 2.2 AA ölçütlerini hedefleyerek hazırlıyoruz: gerçek başlıklar, yeterli renk kontrastı, klavyeyle gezinme ve ekran okuyucuyla okunabilir metin.']},
      {title: 'Menülerde', paragraphs: ['Menüler resim değil, metin olarak hazırlanır; böylece büyütülebilir, çevrilebilir ve ekran okuyucuyla okunabilir. Alerjen ve diyet bilgisi yalnızca renge değil, yazıya dayanır.']},
      {title: 'Bilinen sınırlar', paragraphs: ['Üçüncü taraf hizmetler (WhatsApp, Google Haritalar) kendi erişilebilirlik düzeylerine sahiptir.']},
      {title: 'Geri bildirim', paragraphs: [`Erişemediğiniz bir şey olursa ${CONTACT_EMAIL} adresine yazın; düzeltelim.`]},
    ],
  },
  {
    slug: 'kunye',
    title: 'Künye',
    description: 'Likya Menü hizmetini sunan tarafın bilgileri.',
    sections: [
      {
        title: 'Hizmet sağlayıcı',
        paragraphs: [],
        items: [`Marka: Likya Studios · Likya Menü`, `Yürüten: ${LEGAL_ENTITY_NAME}`, `İletişim konumu: ${CONTACT_LOCATION}`, `E-posta: ${CONTACT_EMAIL}`, 'WhatsApp: +90 545 776 05 57', 'Web: likya.studio · likyastudios.live'],
      },
      {title: 'Görseller', paragraphs: ['Restoran fotoğrafı: kallerna, CC BY-SA 4.0, Wikimedia Commons.']},
    ],
  },
];

export const LAST_UPDATED_EN = '4 December 2026';

// English translations share the Turkish slugs. The Turkish text is the binding version.
export const LEGAL_DOCS_EN: LegalDoc[] = [
  {
    slug: 'gizlilik-politikasi',
    title: 'Privacy Policy',
    description: 'What information is processed on likya.studio and your rights.',
    sections: [
      {title: 'Scope and data controller', paragraphs: [`This policy applies to likya.studio, the website of Likya Menü, a product of Likya Studios. The data controller is ${LEGAL_ENTITY_NAME}; contact location ${CONTACT_LOCATION}, email ${CONTACT_EMAIL}.`]},
      {title: 'Information collected on the site', paragraphs: ['This site has no accounts, no stored contact form, no analytics and no advertising scripts. The site itself does not collect personal data.', 'What you type into the free QR and Wi-Fi QR tools is processed only in your browser; it is not sent to a server or stored.']},
      {title: 'Hosting logs', paragraphs: ['The site is hosted on Cloudflare. Cloudflare may process technical connection data such as IP addresses for security and to deliver the service, under its own terms; this data may be processed outside Türkiye.']},
      {title: 'Contact by WhatsApp and email', paragraphs: ['“Get a demo” and contact links open WhatsApp or your email app. Messages you send are subject to that service’s terms; we use them only to answer your request and provide the service, and we do not keep them longer than necessary once the request is settled.']},
      {title: 'Your rights', paragraphs: [`To exercise your rights under Article 11 of the Turkish Personal Data Protection Law No. 6698 (KVKK), write to ${CONTACT_EMAIL}.`]},
    ],
  },
  {
    slug: 'cerez-politikasi',
    title: 'Cookie Policy',
    description: 'How likya.studio uses cookies and browser storage.',
    sections: [
      {title: 'Cookies used', paragraphs: ['This site uses no analytics, advertising or marketing cookies, so it shows no cookie consent banner. Your language choice is kept in the page address (/en), not in a cookie.']},
      {title: 'Essential technical records', paragraphs: ['Our hosting provider Cloudflare may use essential technical cookies or similar records to deliver the site securely and prevent abuse.']},
      {title: 'Fonts', paragraphs: ['Fonts are loaded from Google Fonts. Your browser connects to Google to do this, and technical information such as your IP address is passed to them.']},
      {title: 'Contact', paragraphs: [`Questions: ${CONTACT_EMAIL}.`]},
    ],
  },
  {
    slug: 'kullanim-kosullari',
    title: 'Terms of Use',
    description: 'Terms for using likya.studio and its free tools.',
    sections: [
      {title: 'About', paragraphs: [`Likya Menü is a product of Likya Studios, run by ${LEGAL_ENTITY_NAME} from Kemer, Antalya. These terms cover the use of likya.studio. The scope and price of the menu service are agreed separately, in writing, with each venue.`]},
      {title: 'Examples on the site', paragraphs: ['The sample menu, venue name and prices on the site are illustrative and do not belong to a real venue.']},
      {title: 'Free tools', paragraphs: ['The QR code and Wi-Fi QR generators are provided as they are. Test the code you create with different devices before printing it. You are responsible for the content you put in the code.']},
      {title: 'Intellectual property', paragraphs: ['The Likya brand, logo, design and texts belong to Likya Studios and may not be copied for commercial purposes without written permission.']},
      {title: 'Liability', paragraphs: ['We try to keep the content accurate; blog posts are general information and do not replace legal or financial advice. Mandatory consumer protection rules remain unaffected.']},
      {title: 'Governing law', paragraphs: ['These terms are governed by the laws of the Republic of Türkiye.']},
    ],
  },
  {
    slug: 'hizmet-iptali-ve-iade',
    title: 'Cancellation and Refunds',
    description: 'How cancellation and refund terms are set for Likya Menü and website setup services.',
    sections: [
      {title: 'Terms are in the written quote', paragraphs: ['Likya Menü QR menus and website setup are offered with a separate scope for each venue. The scope, price, payment timing and cancellation and refund terms are stated clearly in the written quote we send before work starts. No fee is charged before you approve the quote.']},
      {title: 'Cancellation requests', paragraphs: [`Send your cancellation request in writing to ${CONTACT_EMAIL} or on our WhatsApp line. It is assessed under the terms of the quote you approved, and we reply in writing.`]},
      {title: 'Your menu and your data', paragraphs: ['When the service ends, on request we hand over your menu content (dishes, prices, descriptions and translations) as a file. Your domain name is yours and stays registered in your name.']},
      {title: 'Statutory rights', paragraphs: ['This page does not remove any rights you have under applicable law that cannot be limited by contract.']},
    ],
  },
  {
    slug: 'erisilebilirlik',
    title: 'Accessibility Statement',
    description: 'How we keep the Likya Menü site and menus usable for everyone.',
    sections: [
      {title: 'Our goal', paragraphs: ['We build the site aiming for WCAG 2.2 AA: real headings, enough colour contrast, keyboard navigation and text that screen readers can read.']},
      {title: 'In the menus', paragraphs: ['Menus are built as text, not images, so they can be enlarged, translated and read by screen readers. Allergen and diet information relies on words, not only on colour.']},
      {title: 'Known limits', paragraphs: ['Third-party services (WhatsApp, Google Maps) have their own accessibility levels.']},
      {title: 'Feedback', paragraphs: [`If you cannot reach something, write to ${CONTACT_EMAIL} and we will fix it.`]},
    ],
  },
  {
    slug: 'kunye',
    title: 'Imprint',
    description: 'Details of the party providing the Likya Menü service.',
    sections: [
      {
        title: 'Service provider',
        paragraphs: [],
        items: [`Brand: Likya Studios · Likya Menü`, `Operated by: ${LEGAL_ENTITY_NAME}`, `Contact location: ${CONTACT_LOCATION}`, `Email: ${CONTACT_EMAIL}`, 'WhatsApp: +90 545 776 05 57', 'Web: likya.studio · likyastudios.live'],
      },
      {title: 'Images', paragraphs: ['Restaurant photo: kallerna, CC BY-SA 4.0, Wikimedia Commons.']},
    ],
  },
];

export const legalDocs = (lang: 'tr' | 'en') => (lang === 'en' ? LEGAL_DOCS_EN : LEGAL_DOCS);
