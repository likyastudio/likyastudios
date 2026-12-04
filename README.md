# Likya Menü (likya.studio)

Türkiye'nin her yerindeki restoran, meyhane, kafe ve oteller için QR menü ürününün tanıtım sitesi. Likya Studios'un ürünüdür.

- **Çatı:** Vite + React 19
- **Bileşenler:** [Astryx](https://github.com/meta/astryx) (MIT). Düğmeler, dil seçici, anahtarlar ve sık sorulanlar Astryx'ten gelir. Tema `src/themes/likya/` klasöründedir (altın-siyah Likya teması). Temayı değiştirdikten sonra şunu çalıştırın: `npx astryx theme build src/themes/likya/likyaTheme.ts`
- **Tasarım kuralları:** [Hallmark](https://github.com/nutlope/hallmark) (MIT). Sayfa stili `src/styles/site.css` içindedir; ilk satırları Hallmark damgasıdır. `tokens.css` ve `base.css`, Hallmark iskeletinden üretildi.
- **Görseller:** Logo dosyaları `public/brand/` klasöründe, fotoğraf `public/photos/` klasöründe (kaynak ve lisans sayfanın alt bilgisinde yazar), link önizlemesi `public/og.jpg`.

## Çalıştırma

```bash
npm install          # .npmrc, isteğe bağlı bir eş paket uyuşmazlığını atlar
npm run dev          # http://localhost:5173
npm run build        # çıktı: dist/
```

## Yayına alma: Cloudflare Pages + likya.studio

Alan adı name.com'da kayıtlı kalır; yalnız DNS yönetimi Cloudflare'e geçer. Böylece site, `likya.studio` (www olmadan) adresinde ücretsiz ve SSL ile açılır. Aynı yerden ücretsiz e-posta yönlendirmesi de kurulabilir.

1. **Cloudflare hesabı:** dash.cloudflare.com'da ücretsiz bir hesap açın.
2. **Alan adını Cloudflare'e ekleyin:** "Add a domain" ile `likya.studio` ekleyin ve Free planı seçin. Cloudflare iki ad sunucusu (nameserver) verir.
3. **name.com'da ad sunucularını değiştirin:** My Domains → likya.studio → Nameservers. name.com'un varsayılan sunucularını silin, Cloudflare'in verdiği iki sunucuyu yazın. Geçiş birkaç dakika ile 24 saat arasında sürer.
4. **Pages projesi:** Cloudflare → Workers & Pages → Create → Pages → Connect to Git → `likyastudio/likyastudios` deposu:
   - Production branch: `likya-studio`
   - Build command: `npm run build`
   - Build output directory: `dist`
   - Ortam değişkeni: `NODE_VERSION` = `22`
5. **Alan adını bağlayın:** Pages projesi → Custom domains → `likya.studio` ve `www.likya.studio`. Cloudflare gerekli DNS kayıtlarını kendisi ekler.
6. **E-posta (isteğe bağlı):** Cloudflare → Email → Email Routing. `merhaba@likya.studio` adresine gelen postaları mevcut Gmail adresine yönlendirin.

Bu daldaki her `git push`, siteyi kendiliğinden yeniden yayınlar.

## Yayından önce doldurulacaklar

- Sayfadaki özellikler (çok dil, alerjen, biten ürünü gizleme, panel) Likya Menü'nün sunacağı hizmet olarak yazıldı. Hepsinin gerçekten sunulduğunu doğrulayın.
- Hero'daki "Liman Meyhanesi" menüsü örnektir; isimler ve fiyatlar temsilîdir.
- Fotoğraf yer tutucudur. Kendi müşteri fotoğraflarınız geldiğinde `public/photos/terrace-sunset.webp` dosyasını değiştirin ve alt bilgideki kaynak satırını güncelleyin.
