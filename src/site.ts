// Shared contact details and navigation for every page.
export const PHONE_DISPLAY = '+90 545 776 05 57';
export const EMAIL_ADDRESS = 'likyastudios@gmail.com';
export const DEMO_TR = 'Merhaba, Likya Menü için demo istiyorum.';
export const DEMO_EN = 'Hello, I would like a demo of Likya Menü.';
export const whatsapp = (text = DEMO_TR) => 'https://wa.me/905457760557?text=' + encodeURIComponent(text);
export const EMAIL = 'mailto:' + EMAIL_ADDRESS + '?subject=' + encodeURIComponent('Likya Menü');

type NavItem = {to: string; tr: string; en: string};

export const NAV: NavItem[] = [
  {to: '/#nasil-calisir', tr: 'Nasıl çalışır', en: 'How it works'},
  {to: '/#ozellikler', tr: 'Özellikler', en: 'Features'},
  {to: '/web-sitesi', tr: 'Web sitesi', en: 'Websites'},
  {to: '/#hesap', tr: 'Hesap', en: 'Pricing'},
  {to: '/sss', tr: 'SSS', en: 'FAQ'},
  {to: '/yardim', tr: 'Yardım', en: 'Help'},
  {to: '/blog', tr: 'Blog', en: 'Blog'},
];

// The second row reads like the courses of a meyhane table.
export const COURSES: (NavItem & {emoji: string})[] = [
  {to: '/#deneyin', emoji: '🫒', tr: 'Soğuk mezeler', en: 'Cold meze'},
  {to: '/#servis', emoji: '🔥', tr: 'Ara sıcaklar', en: 'Hot starters'},
  {to: '/#ozellikler', emoji: '🐟', tr: 'Ana yemek', en: 'Main course'},
  {to: '/#kimler-icin', emoji: '🥂', tr: 'Fasıl', en: 'Who it’s for'},
  {to: '/web-sitesi', emoji: '🍇', tr: 'Tatlı: web sitesi', en: 'Dessert: a website'},
  {to: '/#araclar', emoji: '🍉', tr: 'Meyve tabağı', en: 'Fruit plate'},
  {to: '/#hesap', emoji: '🧾', tr: 'Hesap', en: 'The bill'},
  {to: '/sss', emoji: '☕', tr: 'Türk kahvesi', en: 'Turkish coffee'},
];
