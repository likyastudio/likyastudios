export type Post = {
  slug: string;
  emoji: string;
  title: string;
  summary: string;
  date: string;
  readMinutes: number;
  body: ({h: string} | {p: string} | {list: string[]})[];
};

export const POSTS: Post[] = [
  {
    slug: 'qr-menu-nasil-bastirilir',
    emoji: '🖨️',
    title: 'QR menü nasıl bastırılır? Masada okunan kodun beş kuralı',
    summary: 'Boyut, kontrast, malzeme ve yerleşim: bir kez bastırıp yıllarca kullanacağınız QR kod için kısa bir kontrol listesi.',
    date: '4 Aralık 2026',
    readMinutes: 4,
    body: [
      {p: 'QR menünün en çok aksayan yeri yazılım değil, baskıdır. Bulanık, küçük ya da parlak bir yüzeye basılmış kod, misafirin ilk denemede vazgeçmesine yol açar. İyi haber şu: doğru basılmış bir kod yıllarca değişmeden çalışır.'},
      {h: '1. Vektör dosya kullanın'},
      {p: 'SVG veya PDF dosyası her boyutta keskin kalır. Telefondan alınmış ekran görüntüsü ya da sosyal medyadan indirilmiş görsel, büyütüldüğünde kenarları dağılır ve okunmaz.'},
      {h: '2. Boyutu okutma mesafesine göre seçin'},
      {p: 'Masada, kolun uzandığı mesafede okutulacak bir kod için 3–4 cm kenar yeterlidir. Kapıda, vitrinde ya da duvarda okutulacak kodu mesafeyle orantılı büyütün.'},
      {h: '3. Kontrast ve boş kenar'},
      {list: ['Açık zemine koyu kod basın; tersini yapmayın.', 'Kodun dört yanında boş bir kenar bırakın; çerçeve ya da desen koda değmesin.', 'Logo ekleyecekseniz ortada küçük tutun ve mutlaka deneyin.']},
      {h: '4. Malzemeyi yüzeye göre seçin'},
      {p: 'Pleksi masa standı, mat laminasyonlu sticker ve cam folyo en yaygın seçeneklerdir. Güneş alan terasta mat yüzey, parlak yüzeyden daha kolay okunur; yansıma kameranın odaklanmasını zorlaştırır.'},
      {h: '5. Çoğaltmadan önce deneyin'},
      {p: 'Bir prova basın, farklı marka ve yaşta birkaç telefonla okutun. Akşam ışığında da deneyin. Sorun yoksa çoğaltın.'},
      {p: 'Likya Menü’de QR kod menünüzün değişmeyen adresini açar. Fiyatı, ürünü ya da dili değiştirdiğinizde kodu yeniden bastırmanız gerekmez.'},
    ],
  },
  {
    slug: 'menude-alerjen-bilgisi',
    emoji: '🥜',
    title: 'Menüde alerjen bilgisi: misafir sormadan cevap vermek',
    summary: 'Alerjen bilgisini menüye nasıl yazmalı, mutfakla nasıl doğrulamalı, garsonun yükünü nasıl azaltmalı?',
    date: '4 Aralık 2026',
    readMinutes: 5,
    body: [
      {p: '“Bunun içinde fıstık var mı?” sorusu garsonu mutfağa götürür, misafiri bekletir. Alerjen bilgisi menüde yazdığında soru masada cevaplanır; garson da emin olmadığı bir şeyi söylemek zorunda kalmaz.'},
      {h: 'Hangi bilgiler yazılmalı?'},
      {list: ['Ürünün içerdiği yaygın alerjenler: süt, yumurta, gluten, kuruyemiş, yer fıstığı, susam, balık, kabuklu deniz ürünleri, yumuşakçalar, soya, hardal, kereviz ve benzerleri.', 'Kısa içerik açıklaması: sos ve garnitürler dahil.', 'Vegan, vejetaryen gibi diyet etiketleri.']},
      {h: 'Bilgiyi mutfakla doğrulayın'},
      {p: 'Alerjen listesini menüyü yazan kişi değil, yemeği yapan ekip doğrulamalıdır. Tarif değiştiğinde menüdeki bilgi de değişmelidir. Güncel tutulmayan alerjen bilgisi, hiç olmamasından daha risklidir.'},
      {h: 'Çapraz bulaşmayı belirtin'},
      {p: 'Aynı fritözde kızartılan ürünler ya da aynı tezgâhta hazırlanan tatlılar için kısa bir not düşün. Ağır alerjisi olan misafir için bu bilgi belirleyicidir.'},
      {h: 'Misafirin dilinde yazın'},
      {p: 'Alerjen bilgisi en çok turist masasında işe yarar. Menünüz çok dilliyse alerjen satırları da çevrilmelidir.'},
      {p: 'Not: Bu yazı genel bilgilendirme amaçlıdır; işletmenizin tabi olduğu güncel mevzuatı ilgili resmî kaynaklardan kontrol edin.'},
    ],
  },
  {
    slug: 'turistler-icin-cok-dilli-menu',
    emoji: '🌍',
    title: 'Turist masası için çok dilli menü: neyi çevirmeli, neyi korumalı?',
    summary: '“Hünkâr beğendi” nasıl çevrilir? Yemek adlarını korumak, açıklamayı çevirmek ve dil seçimi üzerine pratik notlar.',
    date: '4 Aralık 2026',
    readMinutes: 4,
    body: [
      {p: 'Menüyü okuyamayan misafir en tanıdık görünen şeyi sipariş eder. En iyi yemeğiniz, adı anlaşılmadığı için satılmaz.'},
      {h: 'Yemek adını koruyun, açıklamayı çevirin'},
      {p: 'Yöresel yemek adları kelime kelime çevrildiğinde anlamını kaybeder. Adı olduğu gibi bırakıp altına misafirin dilinde kısa bir açıklama yazmak en iyisidir: “Hünkâr beğendi — közlenmiş patlıcan beğendi üzerinde yavaş pişmiş dana eti.”'},
      {h: 'Hangi diller?'},
      {list: ['Misafirlerinizin geldiği ülkeleri rezervasyon ve kasa kayıtlarından çıkarın.', 'Sahil bölgelerinde İngilizce, Rusça ve Almanca çoğu zaman ilk üçtür.', 'Az ama sürekli gelen bir grup varsa onların dilini de ekleyin.']},
      {h: 'Makine çevirisini kontrolsüz yayına almayın'},
      {p: '“Su böreği”nin “water pastry” olduğu menüler hâlâ dolaşıyor. Çeviriyi mutlaka o dili bilen biri okumalı.'},
      {p: 'Likya Menü’de çevirileri biz hazırlarız; yemek adlarını korur, açıklamaları ve alerjenleri aktarırız. Yayından önce siz onaylarsınız.'},
    ],
  },
  {
    slug: 'google-haritalarda-menu-linki',
    emoji: '📍',
    title: 'Google Haritalar’daki menünüz neden fotoğraf değil link olmalı?',
    summary: 'Eski fiyatlı, bulanık menü fotoğrafları yerine her zaman güncel bir menü linki göstermenin yolu.',
    date: '4 Aralık 2026',
    readMinutes: 3,
    body: [
      {p: 'Haritada restoranınıza bakan biri “Menü” sekmesine dokunduğunda çoğu zaman yıllar önce bir misafirin çektiği yamuk bir fotoğraf görür. Fiyatlar eskidir, yarısı okunmaz.'},
      {h: 'Link her zaman günceldir'},
      {p: 'Menü linkini İşletme Profilinize eklediğinizde haritadan gelen misafir, masadaki QR kodun açtığı menünün aynısını görür. Fiyatı bir yerde değiştirirsiniz, her yerde doğru olur.'},
      {h: 'Nasıl eklenir?'},
      {list: ['Google İşletme Profilinizi açın.', '“Profili düzenle” altında menü bağlantısı alanını bulun.', 'Menü adresinizi yapıştırıp kaydedin.']},
      {p: 'Adımların ayrıntısını yardım merkezimizde anlattık.'},
    ],
  },
];
