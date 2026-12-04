import {useEffect, useState} from 'react';
import {Button} from '@astryxdesign/core/Button';
import {PageHead} from '../layout';
import {Link, useL} from '../router';

// Loaded only on the tool pages, so the rest of the site stays light.
const loadQr = () => import('qrcode').then((m) => m.default);

const escapeWifi = (s: string) => s.replace(/([\\;,:"])/g, '\\$1');

function useQr(text: string, dark: string, light: string) {
  const [svg, setSvg] = useState('');
  useEffect(() => {
    if (!text) {
      setSvg('');
      return;
    }
    loadQr()
      .then((QRCode) => QRCode.toString(text, {type: 'svg', margin: 2, errorCorrectionLevel: 'M', color: {dark, light}}))
      .then(setSvg)
      .catch(() => setSvg(''));
  }, [text, dark, light]);
  return svg;
}

function download(name: string, href: string) {
  const a = document.createElement('a');
  a.href = href;
  a.download = name;
  a.click();
}

function QrResult({text, dark, light, file}: {text: string; dark: string; light: string; file: string}) {
  const l = useL();
  const svg = useQr(text, dark, light);
  async function png() {
    const QRCode = await loadQr();
    download(`${file}.png`, await QRCode.toDataURL(text, {width: 1200, margin: 2, color: {dark, light}}));
  }
  function svgFile() {
    download(`${file}.svg`, URL.createObjectURL(new Blob([svg], {type: 'image/svg+xml'})));
  }
  return (
    <div className="qrresult card">
      {svg ? (
        <div className="qrresult__code" role="img" aria-label={l('Oluşturulan QR kod', 'Generated QR code')} dangerouslySetInnerHTML={{__html: svg}} />
      ) : (
        <p className="qrresult__empty">{l('Kodunuz burada görünecek.', 'Your code will appear here.')}</p>
      )}
      <div className="actions">
        <Button label={l('SVG indir', 'Download SVG')} variant="primary" size="md" onClick={svgFile} isDisabled={!svg} />
        <Button label={l('PNG indir', 'Download PNG')} variant="secondary" size="md" onClick={png} isDisabled={!svg} />
      </div>
      <p className="caption">{l('Basmadan önce birkaç telefonla deneyin. Açık zemine koyu kod en iyi okunur.', 'Test with a few phones before printing. A dark code on a light background scans best.')}</p>
    </div>
  );
}

function Colors({dark, light, setDark, setLight}: {dark: string; light: string; setDark: (v: string) => void; setLight: (v: string) => void}) {
  const l = useL();
  return (
    <div className="colors">
      <label>
        {l('Kod rengi', 'Code colour')}
        <input type="color" value={dark} onChange={(e) => setDark(e.target.value)} />
      </label>
      <label>
        {l('Zemin rengi', 'Background colour')}
        <input type="color" value={light} onChange={(e) => setLight(e.target.value)} />
      </label>
    </div>
  );
}

function ToolNote() {
  const l = useL();
  return (
    <p className="caption">
      {l(
        'Yazdıklarınız yalnızca tarayıcınızda işlenir; hiçbir yere gönderilmez ve saklanmaz. Masalarınız için hazır bir QR menü mi istiyorsunuz? ',
        'What you type is processed only in your browser; it is not sent anywhere or stored. Want a ready-made QR menu for your tables? ',
      )}
      <Link to="/#nasil-calisir">{l('Kurulumu biz yapalım.', 'Let us set it up.')}</Link>
    </p>
  );
}

export function QrTool() {
  const l = useL();
  const [text, setText] = useState('https://likya.studio');
  const [dark, setDark] = useState('#2a1f14');
  const [light, setLight] = useState('#ffffff');
  return (
    <>
      <PageHead
        eyebrow={l('🍉 Ücretsiz araç', '🍉 Free tool')}
        title={l(<>QR kod oluşturucu. <mark>Üyelik yok.</mark></>, <>QR code generator. <mark>No sign-up.</mark></>)}
        lead={l('Bir link ya da metin yazın, renginizi seçin, indirin. Kodun süresi dolmaz.', 'Type a link or text, choose your colour and download. The code never expires.')}
      />
      <section className="section is-tight">
        <div className="container tool">
          <form className="form card" onSubmit={(e) => e.preventDefault()}>
            <label>
              {l('Link veya metin', 'Link or text')}
              <input value={text} onChange={(e) => setText(e.target.value)} placeholder="https://" />
            </label>
            <Colors dark={dark} light={light} setDark={setDark} setLight={setLight} />
            <ToolNote />
          </form>
          <QrResult text={text.trim()} dark={dark} light={light} file="qr-kod" />
        </div>
      </section>
    </>
  );
}

export function WifiTool() {
  const l = useL();
  const [ssid, setSsid] = useState('');
  const [password, setPassword] = useState('');
  const [security, setSecurity] = useState<'WPA' | 'WEP' | 'nopass'>('WPA');
  const [hidden, setHidden] = useState(false);
  const [dark, setDark] = useState('#2a1f14');
  const [light, setLight] = useState('#ffffff');
  const text = ssid
    ? `WIFI:T:${security};S:${escapeWifi(ssid)};${security === 'nopass' ? '' : `P:${escapeWifi(password)};`}${hidden ? 'H:true;' : ''};`
    : '';
  return (
    <>
      <PageHead
        eyebrow={l('🍉 Ücretsiz araç', '🍉 Free tool')}
        title={l(<>Wi-Fi QR oluşturucu. <mark>Şifre sorulmasın.</mark></>, <>Wi-Fi QR generator. <mark>No more password requests.</mark></>)}
        lead={l(
          'Misafir kodu okutur, telefon ağa bağlanır. Masa kartına, kasaya ya da menünün altına basın.',
          'Guests scan the code and their phone joins the network. Print it on a table card, at the till or under the menu.',
        )}
      />
      <section className="section is-tight">
        <div className="container tool">
          <form className="form card" onSubmit={(e) => e.preventDefault()}>
            <label>
              {l('Ağ adı (SSID)', 'Network name (SSID)')}
              <input value={ssid} onChange={(e) => setSsid(e.target.value)} autoComplete="off" />
            </label>
            <label>
              {l('Güvenlik', 'Security')}
              <select value={security} onChange={(e) => setSecurity(e.target.value as typeof security)}>
                <option value="WPA">WPA / WPA2 / WPA3</option>
                <option value="WEP">WEP</option>
                <option value="nopass">{l('Şifresiz', 'No password')}</option>
              </select>
            </label>
            {security !== 'nopass' && (
              <label>
                {l('Şifre', 'Password')}
                <input value={password} onChange={(e) => setPassword(e.target.value)} type="text" autoComplete="off" />
              </label>
            )}
            <label className="check">
              <input type="checkbox" checked={hidden} onChange={(e) => setHidden(e.target.checked)} />
              {l('Gizli ağ', 'Hidden network')}
            </label>
            <Colors dark={dark} light={light} setDark={setDark} setLight={setLight} />
            <ToolNote />
          </form>
          <QrResult text={text} dark={dark} light={light} file="wifi-qr" />
        </div>
      </section>
    </>
  );
}
