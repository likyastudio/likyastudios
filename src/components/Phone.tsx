import {DISHES, UI, type Lang} from '../menu';
import {useLang} from '../router';

type PhoneProps = {
  lang?: Lang;
  out?: string[];
  showAllergens?: boolean;
  highlight?: string;
  time?: string;
  label?: string;
};

// A sample guest menu on a phone. Names and prices are illustrative.
// Without an explicit language it follows the site language.
export function Phone({lang, out = [], showAllergens = true, highlight, time = '18.30', label}: PhoneProps) {
  const siteLang = useLang();
  const shown: Lang = lang ?? siteLang;
  const ui = UI[shown];
  const dishes = DISHES.filter((d) => !out.includes(d.id));
  return (
    <div className="phone" role="img" aria-label={label ?? (siteLang === 'en' ? 'Sample QR menu' : 'Örnek QR menü')} lang={shown}>
      <div className="phone__bar" aria-hidden="true">
        <span>{time}</span>
        <span className="phone__notch" />
        <span>●●●</span>
      </div>
      <div className="phone__top">
        <img src="/brand/logo-192.png" alt="" width="28" height="28" />
        <span>{ui.venue}</span>
        <span className="phone__lang">{shown.toUpperCase()}</span>
      </div>
      <p className="phone__section">{ui.section}</p>
      <ul className="phone__list">
        {dishes.map((d) => (
          <li key={d.id} className={'dish' + (highlight === d.id ? ' is-highlight' : '')}>
            <div className="dish__head">
              <span className="dish__name">{d.name[shown]}</span>
              <span className="dish__price">₺{d.price}</span>
            </div>
            <span className="dish__note">{d.note[shown]}</span>
            {showAllergens && (
              <span className="dish__allergen">
                {ui.allergens}: {d.allergens[shown]}
              </span>
            )}
          </li>
        ))}
      </ul>
      {out.length > 0 && (
        <p className="phone__out">
          {DISHES.filter((d) => out.includes(d.id)).map((d) => d.name[shown]).join(', ')}: {ui.soldOut}
        </p>
      )}
    </div>
  );
}

export function Note({who, time, children}: {who: string; time: string; children: React.ReactNode}) {
  return (
    <figure className="note">
      <figcaption>
        {who} · <span className="num">{time}</span>
      </figcaption>
      <blockquote>{children}</blockquote>
    </figure>
  );
}
