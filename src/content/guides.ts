export type Guide = {
  slug: string;
  emoji: string;
  title: string;
  summary: string;
  steps: {title: string; body: string}[];
  tip?: string;
};

export const GUIDES: Guide[] = [
  {
    slug: 'menunuzu-gonderin',
    emoji: '📸',
    title: 'Menünüzü gönderin',
    summary: 'Elinizdeki menüyü hangi biçimde olursa olsun nasıl gönderirsiniz, biz neye bakarız.',
    steps: [
      {title: 'Ne varsa onu gönderin', body: 'Basılı menünün fotoğrafı, PDF, Excel ya da Word dosyası olur. Fotoğraf çekiyorsanız sayfayı düz tutun, gün ışığında ve parlamasız çekin.'},
      {title: 'Eksikleri not edin', body: 'Menüde yazmayan ama sunduğunuz ürünler, kaldırdığınız yemekler ya da yeni fiyatlar varsa mesajın altına kısaca yazın.'},
      {title: 'Logonuzu ekleyin', body: 'Varsa logonuzun dosyasını (PNG veya SVG) ve marka renklerinizi gönderin. Yoksa işletme adınızla sade bir başlık hazırlarız.'},
      {title: 'Dilleri seçin', body: 'Misafirlerinizin en çok hangi dillerden geldiğini söyleyin; çevirileri biz hazırlarız.'},
    ],
    tip: 'WhatsApp’ta “Belge” olarak gönderilen fotoğraflar sıkıştırılmaz ve daha net okunur.',
  },
  {
    slug: 'kontrol-ve-onay',
    emoji: '✅',
    title: 'Kontrol edin, onaylayın',
    summary: 'Hazırladığımız menüyü yayına almadan önce neye bakmalısınız.',
    steps: [
      {title: 'Önizleme linkini açın', body: 'Size gönderdiğimiz önizleme linkini telefonunuzda açın; misafir menüyü böyle görecek.'},
      {title: 'Fiyatları satır satır okuyun', body: 'Özellikle porsiyon ve gramaj farkı olan ürünlerde fiyatları kontrol edin.'},
      {title: 'Alerjenleri doğrulayın', body: 'Alerjen ve içerik bilgisini mutfağınızla birlikte kontrol edin; bu bilgi sizin sorumluluğunuzdadır.'},
      {title: 'Onayınızı yazın', body: 'Düzeltmeleri tek mesajda gönderin. Her şey tamamsa “onay” yazmanız yeterli; menü yayına girer.'},
    ],
  },
  {
    slug: 'qr-kod-baskisi',
    emoji: '🖨️',
    title: 'QR kodu bastırın',
    summary: 'Masa standı, sticker ya da cam folyo için QR kodu doğru bastırmanın yolu.',
    steps: [
      {title: 'Vektör dosyayı kullanın', body: 'Size gönderdiğimiz SVG veya PDF dosyası her boyutta net kalır. Ekran görüntüsü kullanmayın.'},
      {title: 'Boyutu küçük tutmayın', body: 'Masada okutulacak kod için kenarı en az 3 cm olsun; uzaktan okunacaksa büyütün.'},
      {title: 'Kontrastı koruyun', body: 'Açık zemin üzerine koyu kod en iyi okunur. Kodun çevresinde boş bir kenar bırakın.'},
      {title: 'Basmadan önce deneyin', body: 'Provayı birkaç farklı telefonla okutun; sonra çoğaltın.'},
    ],
    tip: 'Kod hiç değişmez; menüyü güncellediğinizde yeniden bastırmanız gerekmez.',
  },
  {
    slug: 'servis-sirasinda',
    emoji: '🍽️',
    title: 'Servis sırasında',
    summary: 'Biten ürünü gizlemek, fiyatı değiştirmek ve akşama özel bir ürün eklemek.',
    steps: [
      {title: 'Biten ürünü gizleyin', body: 'Panelde ürünü “bitti” olarak işaretleyin; menüden kalkar. Ürün geri geldiğinde tek dokunuşla açın.'},
      {title: 'Fiyatı güncelleyin', body: 'Ürünün fiyatını değiştirip kaydedin; masadaki her telefonda yeni fiyat görünür.'},
      {title: 'Günün ürününü ekleyin', body: 'Akşama özel bir yemeği ekleyip öne çıkarın; servis bitince kaldırın.'},
    ],
    tip: 'Panelle uğraşmak istemediğiniz bir anda WhatsApp’tan yazın, değişikliği biz yaparız.',
  },
  {
    slug: 'yeni-dil-ekleyin',
    emoji: '🌍',
    title: 'Yeni dil ekletin',
    summary: 'Misafir profiliniz değişince menüye yeni bir dil eklemek.',
    steps: [
      {title: 'Hangi dil, bize yazın', body: 'Yeni gelen misafirlerin dilini WhatsApp’tan bildirin.'},
      {title: 'Çeviriyi hazırlarız', body: 'Yemek adlarını korur, açıklamaları ve alerjenleri yeni dile aktarırız.'},
      {title: 'Siz kontrol edersiniz', body: 'Mümkünse o dili bilen bir çalışanınıza ya da misafirinize okutun; düzeltmeleri gönderin.'},
    ],
  },
  {
    slug: 'google-haritalarda-menu',
    emoji: '📍',
    title: 'Google Haritalar’da menü',
    summary: 'Menü linkinizi Google İşletme Profilinize ekleyip haritada “Menü” olarak göstermek.',
    steps: [
      {title: 'Profilinizi açın', body: 'Google’da işletmenizin adını aratın ve “İşletme Profilinizi yönetin” bölümüne girin.'},
      {title: 'Menü linkini bulun', body: '“Profili düzenle” altında “Menü” ya da “Menü bağlantısı” alanını açın.'},
      {title: 'Linkinizi yapıştırın', body: 'Size verdiğimiz menü adresini yapıştırıp kaydedin. Google’ın onayı birkaç gün sürebilir.'},
      {title: 'Eski fotoğrafları gözden geçirin', body: 'Haritada eski fiyatlı menü fotoğrafları varsa kaldırılmaları için bildirim gönderin.'},
    ],
    tip: 'Fiyatı menüde değiştirdiğinizde Google’daki link de aynı güncel menüyü açar.',
  },
];

// English versions share the Turkish slugs, so /en/yardim/<slug> mirrors /yardim/<slug>.
export const GUIDES_EN: Guide[] = [
  {
    slug: 'menunuzu-gonderin',
    emoji: '📸',
    title: 'Send us your menu',
    summary: 'How to send the menu you have, in whatever form, and what we look for.',
    steps: [
      {title: 'Send whatever you have', body: 'A photo of the printed menu, a PDF, Excel or Word file all work. If you take photos, hold the page flat, in daylight and without glare.'},
      {title: 'Note what’s missing', body: 'If you serve dishes that are not on the menu, have removed dishes or have new prices, add a short note under your message.'},
      {title: 'Add your logo', body: 'If you have one, send your logo file (PNG or SVG) and brand colours. If not, we make a simple header with your venue name.'},
      {title: 'Choose languages', body: 'Tell us which languages most of your guests speak; we prepare the translations.'},
    ],
    tip: 'Photos sent as a “Document” on WhatsApp are not compressed and are easier to read.',
  },
  {
    slug: 'kontrol-ve-onay',
    emoji: '✅',
    title: 'Check and approve',
    summary: 'What to look at before the menu we prepared goes live.',
    steps: [
      {title: 'Open the preview link', body: 'Open the preview link we send on your phone; this is how guests will see the menu.'},
      {title: 'Read prices line by line', body: 'Check prices carefully, especially for dishes with different portions or weights.'},
      {title: 'Confirm allergens', body: 'Check allergen and ingredient information with your kitchen; this information is your responsibility.'},
      {title: 'Send your approval', body: 'Send corrections in one message. If everything is right, just write “approved” and the menu goes live.'},
    ],
  },
  {
    slug: 'qr-kod-baskisi',
    emoji: '🖨️',
    title: 'Print the QR code',
    summary: 'How to print the QR code properly for table stands, stickers or window film.',
    steps: [
      {title: 'Use the vector file', body: 'The SVG or PDF file we send stays sharp at any size. Don’t use a screenshot.'},
      {title: 'Don’t make it too small', body: 'For a code scanned at the table, make each side at least 3 cm; make it bigger if it is scanned from further away.'},
      {title: 'Keep the contrast', body: 'A dark code on a light background scans best. Leave a blank margin around the code.'},
      {title: 'Test before printing', body: 'Scan a proof with a few different phones, then print copies.'},
    ],
    tip: 'The code never changes; you don’t need to reprint it when you update the menu.',
  },
  {
    slug: 'servis-sirasinda',
    emoji: '🍽️',
    title: 'During service',
    summary: 'Hiding a sold-out dish, changing a price and adding a special for the evening.',
    steps: [
      {title: 'Hide sold-out dishes', body: 'Mark the dish as “sold out” in the panel and it leaves the menu. Turn it back on with one tap when it’s available again.'},
      {title: 'Update a price', body: 'Change the dish price and save; the new price shows on every phone at the table.'},
      {title: 'Add a dish of the day', body: 'Add an evening special and highlight it; remove it when service ends.'},
    ],
    tip: 'If you don’t want to deal with the panel mid-service, message us on WhatsApp and we make the change.',
  },
  {
    slug: 'yeni-dil-ekleyin',
    emoji: '🌍',
    title: 'Add a new language',
    summary: 'Adding a new language to the menu when your guests change.',
    steps: [
      {title: 'Tell us which language', body: 'Let us know on WhatsApp which language your new guests speak.'},
      {title: 'We prepare the translation', body: 'We keep dish names and translate descriptions and allergens into the new language.'},
      {title: 'You check it', body: 'If possible, have a staff member or guest who speaks the language read it, and send us any corrections.'},
    ],
  },
  {
    slug: 'google-haritalarda-menu',
    emoji: '📍',
    title: 'Your menu on Google Maps',
    summary: 'Adding your menu link to your Google Business Profile so it shows as “Menu” on the map.',
    steps: [
      {title: 'Open your profile', body: 'Search Google for your venue name and open “Manage your Business Profile”.'},
      {title: 'Find the menu link', body: 'Under “Edit profile”, open the “Menu” or “Menu link” field.'},
      {title: 'Paste your link', body: 'Paste the menu address we gave you and save. Google’s review can take a few days.'},
      {title: 'Review old photos', body: 'If the map shows old menu photos with outdated prices, report them for removal.'},
    ],
    tip: 'When you change a price on the menu, the Google link opens the same up-to-date menu.',
  },
];

export const guides = (lang: 'tr' | 'en') => (lang === 'en' ? GUIDES_EN : GUIDES);
