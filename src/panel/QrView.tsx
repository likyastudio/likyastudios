import {useEffect, useState} from 'react';
import type {Venue} from '../shared/menu-model';

const loadQr = () => import('qrcode').then((m) => m.default);

function save(name: string, href: string) {
  const a = document.createElement('a');
  a.href = href;
  a.download = name;
  a.click();
}

export function QrView({venue}: {venue: Venue}) {
  const url = `https://likya.studio/m/${venue.slug}`;
  const [svg, setSvg] = useState('');
  useEffect(() => {
    loadQr()
      .then((QR) => QR.toString(url, {type: 'svg', margin: 2, errorCorrectionLevel: 'M', color: {dark: '#2a1f14', light: '#ffffff'}}))
      .then(setSvg);
  }, [url]);
  const file = `${venue.slug}-qr-menu`;
  return (
    <section className="p-card">
      <h2>QR kod</h2>
      <p className="p-muted">
        Bu kod her zaman <a href={url} target="_blank" rel="noopener">{url.replace('https://', '')}</a> adresini açar. Menüyü değiştirdiğinizde kodu yeniden bastırmanız gerekmez.
      </p>
      {!venue.published && <p className="p-alert is-note">Menü henüz yayında değil. Kodu basabilirsiniz, ama misafirler menüyü yayına aldığınızda görür.</p>}
      <div className="p-qr" role="img" aria-label={`${venue.name} menüsü için QR kod`} dangerouslySetInnerHTML={{__html: svg}} />
      <div className="p-row">
        <button className="p-btn" disabled={!svg} onClick={() => save(`${file}.svg`, URL.createObjectURL(new Blob([svg], {type: 'image/svg+xml'})))}>
          SVG indir (matbaa için)
        </button>
        <button
          className="p-btn is-ghost"
          disabled={!svg}
          onClick={async () => save(`${file}.png`, await (await loadQr()).toDataURL(url, {width: 1600, margin: 2, color: {dark: '#2a1f14', light: '#ffffff'}}))}
        >
          PNG indir
        </button>
        <a className="p-btn is-ghost" href={url} target="_blank" rel="noopener">
          Menüyü aç ↗
        </a>
      </div>
      <p className="p-hint">Baskı: kenarı en az 3 cm, açık zemin, kodun çevresinde boşluk. Basmadan önce birkaç telefonla deneyin.</p>
    </section>
  );
}
