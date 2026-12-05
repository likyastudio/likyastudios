// Turns a menu pasted as text (from Excel, Word, WhatsApp or a PDF) into draft categories.
// Deterministic and free: no AI involved, so it is exact when the text is clean.

export type ParsedItem = {name: string; description: string; price: string};
export type ParsedCategory = {name: string; items: ParsedItem[]};

// "150", "1.250", "42,50", "42.50", "150 TL", "₺150", "150₺"
const PRICE = /^(?:₺\s*)?(\d{1,3}(?:[.\s]\d{3})+|\d+)(?:[.,](\d{1,2}))?\s*(?:TL|tl|Tl|₺|TRY)?$/;
const TRAILING_PRICE = /^(.*?)[\s.…·_:–—-]*\s(?:₺\s*)?(\d{1,3}(?:[.]\d{3})+|\d+)(?:[.,](\d{1,2}))?\s*(?:TL|tl|Tl|₺|TRY)?\s*$/;
const HEADER_WORDS = /^(kategori|category|ürün|ürün adı|urun|item|name|ad|isim|fiyat|price|açıklama|aciklama|description|tutar)$/i;

const clean = (s: string) => s.replace(/\s+/g, ' ').trim();
const priceText = (whole: string, dec?: string) => whole.replace(/[.\s]/g, '') + (dec ? ',' + dec : '');

function isHeading(line: string) {
  const letters = line.replace(/[^A-Za-zÇĞİÖŞÜçğıöşü]/g, '');
  if (!letters) return false;
  return line.endsWith(':') || (letters.length >= 3 && letters === letters.toLocaleUpperCase('tr') && line.length <= 40);
}

function fromTable(rows: string[][]): ParsedCategory[] {
  const out: ParsedCategory[] = [];
  const cat = (name: string) => {
    const n = clean(name) || 'Menü';
    let c = out.find((x) => x.name.toLocaleLowerCase('tr') === n.toLocaleLowerCase('tr'));
    if (!c) out.push((c = {name: n, items: []}));
    return c;
  };
  // A first column that repeats like a category (Kategori | Ürün | Fiyat | Açıklama).
  const priceCol = (r: string[]) => r.findIndex((x) => PRICE.test(clean(x)));
  const withCategoryColumn = rows.filter((r) => r.filter((x) => clean(x)).length >= 3 && priceCol(r) >= 2).length >= rows.length / 2;
  let current: ParsedCategory | null = null;
  for (const raw of rows) {
    const cells = raw.map(clean);
    const filled = cells.filter(Boolean);
    if (!filled.length) continue;
    if (filled.every((x) => HEADER_WORDS.test(x))) continue;
    const p = priceCol(cells);
    if (filled.length === 1 && p < 0) {
      current = cat(filled[0].replace(/:$/, ''));
      continue;
    }
    const m = p >= 0 ? PRICE.exec(cells[p])! : null;
    const texts = cells.filter((x, i) => x && i !== p);
    let target: ParsedCategory;
    if (withCategoryColumn && texts.length >= 2) {
      target = cat(texts.shift()!);
    } else target = current ?? cat('Menü');
    const [name, ...rest] = texts;
    if (!name) continue;
    target.items.push({name, description: rest.join(', '), price: m ? priceText(m[1], m[2]) : ''});
  }
  return out.filter((c) => c.items.length);
}

function fromLines(lines: string[]): ParsedCategory[] {
  const out: ParsedCategory[] = [];
  let current: ParsedCategory | null = null;
  let last: ParsedItem | null = null;
  const ensure = () => current ?? (out.push((current = {name: 'Menü', items: []})), current);
  for (const raw of lines) {
    const line = clean(raw).replace(/^[•*·▪-]\s+/, '');
    if (!line) continue;
    const m = TRAILING_PRICE.exec(line);
    if (m && clean(m[1])) {
      last = {name: clean(m[1]).replace(/[.…·_:–—-]+$/, '').trim(), description: '', price: priceText(m[2], m[3])};
      ensure().items.push(last);
      continue;
    }
    if (isHeading(line)) {
      out.push((current = {name: line.replace(/:$/, '').trim(), items: []}));
      last = null;
      continue;
    }
    // A line under an item that starts in lower case or in brackets is its description.
    if (last && (/^[a-zçğıöşü(]/.test(line) || line.startsWith('('))) {
      last.description = clean([last.description, line.replace(/^\(|\)$/g, '')].filter(Boolean).join(', '));
      continue;
    }
    last = {name: line, description: '', price: ''};
    ensure().items.push(last);
  }
  return out.filter((c) => c.items.length);
}

export function parseMenuText(text: string): ParsedCategory[] {
  const lines = text.replace(/\r/g, '').split('\n');
  const tabbed = lines.filter((l) => l.includes('\t')).length;
  if (tabbed >= Math.max(2, lines.filter((l) => l.trim()).length / 2)) return fromTable(lines.map((l) => l.split('\t')));
  // Semicolon-separated (CSV saved from Excel in Turkish locale).
  const semi = lines.filter((l) => (l.match(/;/g) ?? []).length >= 1).length;
  if (semi >= Math.max(2, lines.filter((l) => l.trim()).length / 2)) return fromTable(lines.map((l) => l.split(';')));
  return fromLines(lines);
}
