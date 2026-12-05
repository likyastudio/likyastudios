// Images are resized in the browser before upload, so phones send ~100 KB instead of several MB
// and the database only ever holds small files.

async function bitmap(file: File) {
  try {
    return await createImageBitmap(file, {imageOrientation: 'from-image'});
  } catch {
    throw new Error('Görsel açılamadı. JPEG, PNG ya da WebP kullanın (iPhone’da Ayarlar › Kamera › Biçimler › “En Uyumlu”).');
  }
}

/** WebP where the browser can encode it (smaller); otherwise JPEG, or PNG when transparency must stay. */
function encode(canvas: HTMLCanvasElement, quality: number, keepAlpha: boolean) {
  const webp = canvas.toDataURL('image/webp', quality);
  if (webp.startsWith('data:image/webp')) return webp;
  return keepAlpha ? canvas.toDataURL('image/png') : canvas.toDataURL('image/jpeg', quality);
}

function draw(bmp: ImageBitmap, w: number, h: number, crop?: {sx: number; sy: number; sw: number; sh: number}, background?: string) {
  const canvas = document.createElement('canvas');
  canvas.width = Math.round(w);
  canvas.height = Math.round(h);
  const ctx = canvas.getContext('2d')!;
  if (background) {
    ctx.fillStyle = background;
    ctx.fillRect(0, 0, canvas.width, canvas.height);
  }
  ctx.imageSmoothingQuality = 'high';
  if (crop) ctx.drawImage(bmp, crop.sx, crop.sy, crop.sw, crop.sh, 0, 0, canvas.width, canvas.height);
  else ctx.drawImage(bmp, 0, 0, canvas.width, canvas.height);
  return canvas;
}

/** Logo: at most 512 px, transparency kept. */
export async function logoImage(file: File): Promise<string> {
  const bmp = await bitmap(file);
  let url = '';
  // PNG logos (browsers without WebP encoding) can be large; step down until it fits comfortably.
  for (const max of [512, 384, 256]) {
    const s = Math.min(1, max / Math.max(bmp.width, bmp.height));
    url = encode(draw(bmp, bmp.width * s, bmp.height * s), 0.9, true);
    if (url.length < 380_000) break;
  }
  bmp.close();
  return url;
}

/** Dish photo: full picture at most 1000 px, plus a square 240 px thumbnail for the menu list. */
export async function dishImages(file: File): Promise<{image: string; thumb: string}> {
  const bmp = await bitmap(file);
  const s = Math.min(1, 1000 / Math.max(bmp.width, bmp.height));
  const image = encode(draw(bmp, bmp.width * s, bmp.height * s, undefined, '#ffffff'), 0.8, false);
  const side = Math.min(bmp.width, bmp.height);
  const thumb = encode(draw(bmp, 240, 240, {sx: (bmp.width - side) / 2, sy: (bmp.height - side) / 2, sw: side, sh: side}, '#ffffff'), 0.78, false);
  bmp.close();
  return {image, thumb};
}

/** Cover photo: wide picture at most 1600 px, for the top of the guest menu. */
export async function coverImage(file: File): Promise<string> {
  const bmp = await bitmap(file);
  let url = '';
  for (const [max, q] of [[1600, 0.78], [1200, 0.72]] as const) {
    const s = Math.min(1, max / Math.max(bmp.width, bmp.height));
    url = encode(draw(bmp, bmp.width * s, bmp.height * s, undefined, '#ffffff'), q, false);
    if (url.length < 580_000) break;
  }
  bmp.close();
  return url;
}
