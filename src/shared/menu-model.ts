// Shared by the guest menu (functions/m), the API (functions/api) and the panel (src/panel).
// Pure data and helpers only: no DOM, no Workers APIs.

export const MENU_LANGS = [
  {code: 'tr', label: 'TR', name: 'Türkçe', dir: 'ltr'},
  {code: 'en', label: 'EN', name: 'English', dir: 'ltr'},
  {code: 'ru', label: 'RU', name: 'Русский', dir: 'ltr'},
  {code: 'de', label: 'DE', name: 'Deutsch', dir: 'ltr'},
  {code: 'fr', label: 'FR', name: 'Français', dir: 'ltr'},
  {code: 'ar', label: 'AR', name: 'العربية', dir: 'rtl'},
] as const;

export type MenuLang = (typeof MENU_LANGS)[number]['code'];
export const LANG_CODES = MENU_LANGS.map((l) => l.code) as MenuLang[];
export const isLang = (v: unknown): v is MenuLang => typeof v === 'string' && (LANG_CODES as string[]).includes(v);

/** Text in several languages, e.g. {tr: 'Humus', en: 'Hummus'}. */
export type Localized = Partial<Record<MenuLang, string>>;

type Names = Record<MenuLang, string>;

// The 14 allergens food businesses are expected to declare (Turkish Food Codex / EU 1169/2011).
export const ALLERGENS: {code: string; name: Names}[] = [
  {code: 'gluten', name: {tr: 'Gluten', en: 'Gluten', ru: 'Глютен', de: 'Gluten', fr: 'Gluten', ar: 'الغلوتين'}},
  {code: 'crustaceans', name: {tr: 'Kabuklu deniz ürünleri', en: 'Crustaceans', ru: 'Ракообразные', de: 'Krebstiere', fr: 'Crustacés', ar: 'القشريات'}},
  {code: 'eggs', name: {tr: 'Yumurta', en: 'Eggs', ru: 'Яйца', de: 'Eier', fr: 'Œufs', ar: 'البيض'}},
  {code: 'fish', name: {tr: 'Balık', en: 'Fish', ru: 'Рыба', de: 'Fisch', fr: 'Poisson', ar: 'السمك'}},
  {code: 'peanuts', name: {tr: 'Yer fıstığı', en: 'Peanuts', ru: 'Арахис', de: 'Erdnüsse', fr: 'Arachides', ar: 'الفول السوداني'}},
  {code: 'soy', name: {tr: 'Soya', en: 'Soy', ru: 'Соя', de: 'Soja', fr: 'Soja', ar: 'الصويا'}},
  {code: 'milk', name: {tr: 'Süt', en: 'Milk', ru: 'Молоко', de: 'Milch', fr: 'Lait', ar: 'الحليب'}},
  {code: 'nuts', name: {tr: 'Sert kabuklu yemişler', en: 'Tree nuts', ru: 'Орехи', de: 'Schalenfrüchte', fr: 'Fruits à coque', ar: 'المكسرات'}},
  {code: 'celery', name: {tr: 'Kereviz', en: 'Celery', ru: 'Сельдерей', de: 'Sellerie', fr: 'Céleri', ar: 'الكرفس'}},
  {code: 'mustard', name: {tr: 'Hardal', en: 'Mustard', ru: 'Горчица', de: 'Senf', fr: 'Moutarde', ar: 'الخردل'}},
  {code: 'sesame', name: {tr: 'Susam', en: 'Sesame', ru: 'Кунжут', de: 'Sesam', fr: 'Sésame', ar: 'السمسم'}},
  {code: 'sulphites', name: {tr: 'Sülfit', en: 'Sulphites', ru: 'Сульфиты', de: 'Sulfite', fr: 'Sulfites', ar: 'الكبريتيت'}},
  {code: 'lupin', name: {tr: 'Acı bakla', en: 'Lupin', ru: 'Люпин', de: 'Lupinen', fr: 'Lupin', ar: 'الترمس'}},
  {code: 'molluscs', name: {tr: 'Yumuşakçalar', en: 'Molluscs', ru: 'Моллюски', de: 'Weichtiere', fr: 'Mollusques', ar: 'الرخويات'}},
];

export const TAGS: {code: string; icon: string; name: Names}[] = [
  {code: 'vegan', icon: '🌱', name: {tr: 'Vegan', en: 'Vegan', ru: 'Веган', de: 'Vegan', fr: 'Végan', ar: 'نباتي صرف'}},
  {code: 'vegetarian', icon: '🥕', name: {tr: 'Vejetaryen', en: 'Vegetarian', ru: 'Вегетарианское', de: 'Vegetarisch', fr: 'Végétarien', ar: 'نباتي'}},
  {code: 'spicy', icon: '🌶️', name: {tr: 'Acılı', en: 'Spicy', ru: 'Острое', de: 'Scharf', fr: 'Épicé', ar: 'حار'}},
  {code: 'glutenfree', icon: '🌾', name: {tr: 'Glutensiz', en: 'Gluten-free', ru: 'Без глютена', de: 'Glutenfrei', fr: 'Sans gluten', ar: 'خالٍ من الغلوتين'}},
  {code: 'new', icon: '✨', name: {tr: 'Yeni', en: 'New', ru: 'Новинка', de: 'Neu', fr: 'Nouveau', ar: 'جديد'}},
  {code: 'chef', icon: '⭐', name: {tr: 'Şefin önerisi', en: 'Chef’s pick', ru: 'Выбор шефа', de: 'Empfehlung des Küchenchefs', fr: 'Suggestion du chef', ar: 'اختيار الشيف'}},
];

/** Guest-facing words on the menu page. */
export const GUEST_UI: Record<MenuLang, {allergens: string; menu: string; wifi: string; password: string; call: string; directions: string; hours: string; language: string; madeWith: string; notFound: string; prices: string}> = {
  tr: {allergens: 'Alerjen', menu: 'Menü', wifi: 'Wi-Fi', password: 'Şifre', call: 'Ara', directions: 'Yol tarifi', hours: 'Çalışma saatleri', language: 'Dil', madeWith: 'Likya Menü ile hazırlandı', notFound: 'Bu menü bulunamadı.', prices: 'Fiyatlara KDV dahildir.'},
  en: {allergens: 'Allergens', menu: 'Menu', wifi: 'Wi-Fi', password: 'Password', call: 'Call', directions: 'Directions', hours: 'Opening hours', language: 'Language', madeWith: 'Made with Likya Menü', notFound: 'This menu was not found.', prices: 'Prices include VAT.'},
  ru: {allergens: 'Аллергены', menu: 'Меню', wifi: 'Wi-Fi', password: 'Пароль', call: 'Позвонить', directions: 'Маршрут', hours: 'Часы работы', language: 'Язык', madeWith: 'Сделано в Likya Menü', notFound: 'Меню не найдено.', prices: 'Цены включают НДС.'},
  de: {allergens: 'Allergene', menu: 'Speisekarte', wifi: 'WLAN', password: 'Passwort', call: 'Anrufen', directions: 'Route', hours: 'Öffnungszeiten', language: 'Sprache', madeWith: 'Erstellt mit Likya Menü', notFound: 'Diese Speisekarte wurde nicht gefunden.', prices: 'Preise inkl. MwSt.'},
  fr: {allergens: 'Allergènes', menu: 'Menu', wifi: 'Wi-Fi', password: 'Mot de passe', call: 'Appeler', directions: 'Itinéraire', hours: 'Horaires', language: 'Langue', madeWith: 'Réalisé avec Likya Menü', notFound: 'Ce menu est introuvable.', prices: 'Prix TVA incluse.'},
  ar: {allergens: 'مسببات الحساسية', menu: 'القائمة', wifi: 'واي فاي', password: 'كلمة المرور', call: 'اتصال', directions: 'الاتجاهات', hours: 'ساعات العمل', language: 'اللغة', madeWith: 'صُنعت باستخدام Likya Menü', notFound: 'لم يتم العثور على هذه القائمة.', prices: 'الأسعار تشمل الضريبة.'},
};

export type VenueInfo = {
  phone?: string;
  whatsapp?: string;
  instagram?: string;
  address?: string;
  mapsUrl?: string;
  hours?: string;
  wifiName?: string;
  wifiPassword?: string;
  note?: Localized;
};

export type Venue = {
  id: string;
  slug: string;
  name: string;
  langs: MenuLang[];
  defaultLang: MenuLang;
  info: VenueInfo;
  published: boolean;
  updatedAt: number;
  /** Image id of the venue logo, served at /img/<id>. */
  logo: string | null;
  /** Brand colour as #rrggbb. */
  accent: string | null;
  /** Built-in look of the guest menu; null means "klasik". */
  theme: ThemeId | null;
  /** Image id of the wide cover photo shown at the top of the menu. */
  cover: string | null;
};

/**
 * Built-in guest menu themes. Each is a set of CSS variables plus a layout for the dish list,
 * so every theme keeps translations, sold-out hiding, allergens and the no-JavaScript fast page.
 */
export const THEMES = [
  {id: 'klasik', name: 'Klasik', hint: 'Krem zemin, sade liste. Her mekâna uyar.', layout: 'list', dark: false},
  {id: 'ege', name: 'Ege', hint: 'Beyaz ve lacivert, deniz şeridi. Balıkçı, rakı-balık, otel, havuz barı.', layout: 'cards', dark: false},
  {id: 'meyhane', name: 'Meyhane', hint: 'Eski kâğıt, lacivert yazı, noktalı fiyat çizgisi. Meyhane, lokanta.', layout: 'list', dark: false},
  {id: 'ocak', name: 'Ocak', hint: 'Kömür zemin, köz turuncusu, kalın başlıklar. Kebap, ocakbaşı, ızgara, burger.', layout: 'list', dark: true},
  {id: 'kahvalti', name: 'Kahvaltı', hint: 'Tereyağı sarısı, domates kırmızısı, yuvarlak kartlar. Kahvaltı, pastane, aile kafesi.', layout: 'cards', dark: false},
  {id: 'atolye', name: 'Atölye', hint: 'Yalın ve modern, ince çizgiler. Nitelikli kahve, bistro, şarap barı.', layout: 'list', dark: false},
  {id: 'gece', name: 'Gece', hint: 'Siyah zemin, altın vurgu. Kokteyl bar, rooftop, akşam fine dining, otel barı.', layout: 'list', dark: true},
  {id: 'vitrin', name: 'Fotoğraflı vitrin', hint: 'Büyük yemek fotoğrafları, ikili ızgara. Fotoğrafı bol menüler.', layout: 'grid', dark: false},
] as const;
export type ThemeId = (typeof THEMES)[number]['id'];
export const isTheme = (v: unknown): v is ThemeId => THEMES.some((t) => t.id === v);
export const ACCENT_RE = /^#[0-9a-f]{6}$/;
/** Where an uploaded image is served; `thumb` gives the small list version of a dish photo. */
export const imageUrl = (id: string, thumb = false) => `/img/${id}${thumb ? '?t=1' : ''}`;
export type Category = {id: string; sort: number; name: Localized; hidden: boolean};
export type Item = {
  id: string;
  categoryId: string;
  sort: number;
  name: Localized;
  description: Localized;
  priceCents: number | null;
  allergens: string[];
  tags: string[];
  soldOut: boolean;
  hidden: boolean;
  /** Image id of the dish photo. */
  photo: string | null;
};
export type FullMenu = {venue: Venue; categories: Category[]; items: Item[]};

/** Text in the wanted language, falling back to the venue's default language, then any language. */
export function pick(text: Localized | undefined, lang: MenuLang, fallback: MenuLang): string {
  if (!text) return '';
  return text[lang]?.trim() || text[fallback]?.trim() || Object.values(text).find((v) => v?.trim())?.trim() || '';
}

/** 64000 -> "640", 4250 -> "42,50". */
export function formatPrice(cents: number | null): string {
  if (cents === null || cents === undefined) return '';
  const whole = Math.trunc(cents / 100);
  const rest = Math.abs(cents % 100);
  const wholeText = whole.toLocaleString('tr-TR');
  return rest ? `${wholeText},${String(rest).padStart(2, '0')}` : wholeText;
}

/** "640" or "42,50" or "42.50" -> cents; empty -> null; invalid -> undefined. */
export function parsePrice(input: string): number | null | undefined {
  const t = input.trim().replace(/\s|₺|TL/gi, '');
  if (!t) return null;
  const m = /^(\d{1,7})(?:[.,](\d{1,2}))?$/.exec(t.replace(/\.(?=\d{3}(\D|$))/g, ''));
  if (!m) return undefined;
  return Number(m[1]) * 100 + (m[2] ? Number(m[2].padEnd(2, '0')) : 0);
}

const TR_MAP: Record<string, string> = {ç: 'c', ğ: 'g', ı: 'i', i: 'i', ö: 'o', ş: 's', ü: 'u', â: 'a', î: 'i', û: 'u'};

/** "Liman Meyhanesi" -> "liman-meyhanesi". */
export function slugify(name: string): string {
  return name
    .toLocaleLowerCase('tr-TR')
    .replace(/[çğıiöşüâîû]/g, (c) => TR_MAP[c] ?? c)
    .normalize('NFKD')
    .replace(/[̀-ͯ]/g, '')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 48);
}

export const SLUG_RE = /^[a-z0-9](?:[a-z0-9-]{0,46}[a-z0-9])?$/;
export const RESERVED_SLUGS = ['panel', 'api', 'admin', 'en', 'm', 'www', 'static', 'assets'];
