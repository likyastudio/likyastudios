// A sample menu for the hero demo. Names and prices are illustrative, not a real venue.
export type Lang = 'tr' | 'en' | 'ru' | 'de';

export const LANGS: {value: Lang; label: string; name: string}[] = [
  {value: 'tr', label: 'TR', name: 'Türkçe'},
  {value: 'en', label: 'EN', name: 'English'},
  {value: 'ru', label: 'RU', name: 'Русский'},
  {value: 'de', label: 'DE', name: 'Deutsch'},
];

type Text = Record<Lang, string>;

export type Dish = {
  id: string;
  name: Text;
  note: Text;
  price: number;
  allergens: Text;
};

export const UI: Record<Lang, {section: string; soldOut: string; allergens: string; venue: string}> = {
  tr: {section: 'Mezeler ve deniz', soldOut: 'Bugün bitti', allergens: 'Alerjen', venue: 'Liman Meyhanesi'},
  en: {section: 'Meze and seafood', soldOut: 'Sold out today', allergens: 'Allergens', venue: 'Liman Meyhanesi'},
  ru: {section: 'Мезе и морепродукты', soldOut: 'Сегодня закончилось', allergens: 'Аллергены', venue: 'Liman Meyhanesi'},
  de: {section: 'Meze und Meeresfrüchte', soldOut: 'Heute ausverkauft', allergens: 'Allergene', venue: 'Liman Meyhanesi'},
};

export const DISHES: Dish[] = [
  {
    id: 'haydari',
    name: {tr: 'Haydari', en: 'Haydari', ru: 'Хайдари', de: 'Haydari'},
    note: {
      tr: 'Süzme yoğurt, nane, sarımsak',
      en: 'Strained yoghurt, mint, garlic',
      ru: 'Густой йогурт, мята, чеснок',
      de: 'Abgetropfter Joghurt, Minze, Knoblauch',
    },
    price: 180,
    allergens: {tr: 'Süt', en: 'Milk', ru: 'Молоко', de: 'Milch'},
  },
  {
    id: 'levrek',
    name: {tr: 'Izgara levrek', en: 'Grilled sea bass', ru: 'Сибас на гриле', de: 'Gegrillter Wolfsbarsch'},
    note: {
      tr: 'Roka, kırmızı soğan, limon',
      en: 'Rocket, red onion, lemon',
      ru: 'Руккола, красный лук, лимон',
      de: 'Rucola, rote Zwiebel, Zitrone',
    },
    price: 640,
    allergens: {tr: 'Balık', en: 'Fish', ru: 'Рыба', de: 'Fisch'},
  },
  {
    id: 'kalamar',
    name: {tr: 'Kalamar tava', en: 'Fried calamari', ru: 'Жареные кальмары', de: 'Frittierte Calamari'},
    note: {
      tr: 'Tarator sos ile',
      en: 'With tarator sauce',
      ru: 'С соусом таратор',
      de: 'Mit Tarator-Soße',
    },
    price: 420,
    allergens: {tr: 'Yumuşakça, gluten, kuruyemiş', en: 'Molluscs, gluten, nuts', ru: 'Моллюски, глютен, орехи', de: 'Weichtiere, Gluten, Nüsse'},
  },
  {
    id: 'humus',
    name: {tr: 'Humus', en: 'Hummus', ru: 'Хумус', de: 'Hummus'},
    note: {
      tr: 'Nohut, tahin, limon, zeytinyağı',
      en: 'Chickpeas, tahini, lemon, olive oil',
      ru: 'Нут, тахини, лимон, оливковое масло',
      de: 'Kichererbsen, Tahini, Zitrone, Olivenöl',
    },
    price: 200,
    allergens: {tr: 'Susam', en: 'Sesame', ru: 'Кунжут', de: 'Sesam'},
  },
];
