export type Faq = {q: string; a: string};
export type FaqGroup = {id: string; title: string; items: Faq[]};

export const FAQ_GROUPS: FaqGroup[] = [
  {
    id: 'baslarken',
    title: 'Başlarken',
    items: [
      {
        q: 'Menümü kendim mi yazmam gerekiyor?',
        a: 'Hayır. Elinizdeki menünün fotoğrafını, PDF’ini ya da Excel dosyasını WhatsApp’tan gönderirsiniz; kategorileri, ürünleri, fiyatları ve açıklamaları biz yerleştiririz. Siz kontrol eder, onay verirsiniz.',
      },
      {
        q: 'Kurulum ne kadar sürer?',
        a: 'Menünün büyüklüğüne ve dil sayısına bağlıdır. Tek dilli, orta boy bir menü genellikle birkaç gün içinde onayınıza hazır olur. Net süreyi menünüzü gördüğümüzde söyleriz.',
      },
      {
        q: 'Antalya dışındayım, yine de kurulum yapıyor musunuz?',
        a: 'Evet. Kurulumu uzaktan yapıyoruz; Türkiye’nin her yerindeki işletmelerle WhatsApp ve e-posta üzerinden çalışıyoruz. QR kod dosyasını baskıya hazır olarak gönderiyoruz.',
      },
    ],
  },
  {
    id: 'misafir',
    title: 'Misafir tarafı',
    items: [
      {
        q: 'Misafir uygulama indirmek zorunda mı?',
        a: 'Hayır. Menü bir web sayfasıdır; misafir telefon kamerasıyla QR kodu okutur ve menü açılır. Uygulama, üyelik ya da giriş yoktur.',
      },
      {
        q: 'Menü hangi dillerde olabilir?',
        a: 'Türkçe, İngilizce, Rusça ve Almanca en sık istenenler; başka diller de eklenebilir. Çevirileri biz hazırlarız, yemek adlarını korurken açıklamaları misafirin anlayacağı dile aktarırız. Yayına almadan önce siz kontrol edersiniz.',
      },
      {
        q: 'Alerjen bilgisi gösterilebiliyor mu?',
        a: 'Evet. Her ürünün altına alerjenleri, içeriği ve vegan, vejetaryen gibi etiketleri ekleyebiliriz. Bilgiyi siz verirsiniz; doğruluğu işletmenin sorumluluğundadır.',
      },
    ],
  },
  {
    id: 'gunluk',
    title: 'Günlük kullanım',
    items: [
      {
        q: 'Fiyatları kendim değiştirebilir miyim?',
        a: 'Evet. Fiyat, ürün ve biten ürün değişikliklerini panelden siz yaparsınız. İsterseniz WhatsApp’tan yazarsınız, biz yaparız.',
      },
      {
        q: 'Menü değişince QR kodu yeniden bastırmam gerekir mi?',
        a: 'Hayır. QR kod hep aynı adresi açar; değişiklikler aynı kodun arkasında yayına girer. Kodu bir kez bastırırsınız.',
      },
      {
        q: 'Birden fazla şubem ya da satış noktam var.',
        a: 'Her şube veya nokta (lobi bar, havuz, oda servisi gibi) için ayrı menü ve ayrı QR kod hazırlanabilir. Kapsamı menülerinizi gördüğümüzde birlikte belirleriz.',
      },
    ],
  },
  {
    id: 'hesap',
    title: 'Hesap ve kapsam',
    items: [
      {
        q: 'Fiyatı ne kadar?',
        a: 'Menünüzün büyüklüğüne, dil sayısına ve şube sayısına göre değişir. WhatsApp’tan yazın, menünüzü gördükten sonra aynı gün net fiyatı söyleyelim.',
      },
      {
        q: 'Menü sipariş ya da ödeme alır mı?',
        a: 'Hayır. Likya Menü bir menüdür; sipariş garsonunuzda, ödeme kasanızda kalır. Komisyon yoktur, yeni bir POS ya da tablet gerekmez.',
      },
      {
        q: 'Google Haritalar’da menümü gösterebilir miyim?',
        a: 'Evet. Menünüzün linkini Google İşletme Profilinize ekleyebilirsiniz; adımları yardım merkezinde anlattık.',
      },
    ],
  },
];

export const FAQ_GROUPS_EN: FaqGroup[] = [
  {
    id: 'baslarken',
    title: 'Getting started',
    items: [
      {
        q: 'Do I have to type up my menu myself?',
        a: 'No. Send a photo, PDF or Excel file of your current menu on WhatsApp; we add the categories, dishes, prices and descriptions. You check it and approve.',
      },
      {
        q: 'How long does setup take?',
        a: 'It depends on the size of the menu and the number of languages. A medium-sized menu in one language is usually ready for your approval within a few days. We give you an exact time once we have seen your menu.',
      },
      {
        q: 'I’m outside Antalya. Do you still set it up?',
        a: 'Yes. Setup is done remotely; we work with venues anywhere in Türkiye over WhatsApp and email. We send the QR code file ready to print.',
      },
    ],
  },
  {
    id: 'misafir',
    title: 'For your guests',
    items: [
      {
        q: 'Do guests have to download an app?',
        a: 'No. The menu is a web page; guests scan the QR code with their phone camera and the menu opens. No app, no sign-up, no login.',
      },
      {
        q: 'Which languages can the menu be in?',
        a: 'Turkish, English, Russian and German are the most requested; other languages can be added. We prepare the translations, keeping dish names and translating descriptions so guests understand them. You check everything before it goes live.',
      },
      {
        q: 'Can allergen information be shown?',
        a: 'Yes. We can add allergens, ingredients and labels such as vegan or vegetarian under each dish. You provide the information; the venue is responsible for its accuracy.',
      },
    ],
  },
  {
    id: 'gunluk',
    title: 'Day to day',
    items: [
      {
        q: 'Can I change prices myself?',
        a: 'Yes. You change prices, dishes and sold-out items from the panel. Or message us on WhatsApp and we make the change.',
      },
      {
        q: 'Do I need to reprint the QR code when the menu changes?',
        a: 'No. The QR code always opens the same address; changes go live behind the same code. You print it once.',
      },
      {
        q: 'I have several branches or outlets.',
        a: 'Each branch or outlet (lobby bar, pool, room service and so on) can have its own menu and its own QR code. We agree the scope together once we have seen your menus.',
      },
    ],
  },
  {
    id: 'hesap',
    title: 'Price and scope',
    items: [
      {
        q: 'How much does it cost?',
        a: 'It depends on the size of your menu, the number of languages and the number of branches. Message us on WhatsApp and we will give you an exact price on the same day, once we have seen your menu.',
      },
      {
        q: 'Does the menu take orders or payments?',
        a: 'No. Likya Menü is a menu; orders stay with your waiter and payments at your till. There is no commission and no need for a new POS or tablet.',
      },
      {
        q: 'Can I show my menu on Google Maps?',
        a: 'Yes. You can add your menu link to your Google Business Profile; the steps are in the help centre.',
      },
    ],
  },
];

const pickHome = (g: FaqGroup[]): Faq[] => [g[0].items[0], g[1].items[0], g[2].items[1], g[3].items[1], g[3].items[0]];

export const faqGroups = (lang: 'tr' | 'en') => (lang === 'en' ? FAQ_GROUPS_EN : FAQ_GROUPS);
export const homeFaq = (lang: 'tr' | 'en') => pickHome(faqGroups(lang));
