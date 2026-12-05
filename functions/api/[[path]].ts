// Panel API for Likya Menü. Every route below /api is handled here.
import {
  ACCENT_RE,
  ALLERGENS,
  RESERVED_SLUGS,
  SLUG_RE,
  TAGS,
  isLang,
  isTheme,
  type Localized,
  type MenuLang,
  type VenueInfo,
} from '../../src/shared/menu-model';
import {
  SETUP_SECONDS,
  canEditVenue,
  checkPasswordRules,
  currentUser,
  endSession,
  hashPassword,
  randomToken,
  sha256,
  startSession,
  verifyPassword,
  type SessionUser,
} from '../_lib/auth';
import {listVenues, loadMenu, venueBy} from '../_lib/db';
import {checkVenueLimit, countVenueUse, ensureBudget, refundVenueUse, readMenuPhoto, remainingToday, translateTexts, usedNeuronsToday, DAILY_NEURON_BUDGET, type DraftCategory} from '../_lib/ai';
import type {Env} from '../_lib/env';
import {HttpError, fail, json, newId, now} from '../_lib/http';

type Ctx = {req: Request; env: Env; params: string[]; body: Record<string, unknown>; user: SessionUser | null};
type Handler = (c: Ctx) => Promise<Response>;

// ---------- input checks ----------

const str = (v: unknown, max: number, field: string): string => {
  if (v === undefined || v === null) return '';
  if (typeof v !== 'string') fail(400, `${field} geçersiz.`);
  const t = (v as string).trim();
  if (t.length > max) fail(400, `${field} en fazla ${max} karakter olabilir.`);
  return t;
};

const localized = (v: unknown, max: number, field: string): Localized => {
  if (v === undefined || v === null) return {};
  if (typeof v !== 'object' || Array.isArray(v)) fail(400, `${field} geçersiz.`);
  const out: Localized = {};
  for (const [k, val] of Object.entries(v as object)) {
    if (!isLang(k)) continue;
    const t = str(val, max, field);
    if (t) out[k] = t;
  }
  return out;
};

const codes = (v: unknown, allowed: string[], field: string): string[] => {
  if (v === undefined) return [];
  if (!Array.isArray(v)) fail(400, `${field} geçersiz.`);
  return [...new Set((v as unknown[]).filter((x): x is string => typeof x === 'string' && allowed.includes(x)))];
};

const price = (v: unknown): number | null => {
  if (v === null || v === undefined || v === '') return null;
  if (typeof v !== 'number' || !Number.isInteger(v) || v < 0 || v > 100_000_000) fail(400, 'Fiyat geçersiz.');
  return v as number;
};

const langs = (v: unknown): MenuLang[] => {
  if (!Array.isArray(v) || !v.length) fail(400, 'En az bir dil seçin.');
  const out = [...new Set((v as unknown[]).filter(isLang))];
  if (!out.length) fail(400, 'En az bir dil seçin.');
  return out;
};

const info = (v: unknown): VenueInfo => {
  if (typeof v !== 'object' || v === null || Array.isArray(v)) fail(400, 'İşletme bilgileri geçersiz.');
  const o = v as Record<string, unknown>;
  const url = (x: unknown, field: string) => {
    const t = str(x, 500, field);
    if (t && !/^https:\/\//i.test(t)) fail(400, `${field} https:// ile başlamalı.`);
    return t;
  };
  const out: VenueInfo = {
    phone: str(o.phone, 40, 'Telefon'),
    whatsapp: str(o.whatsapp, 40, 'WhatsApp'),
    instagram: str(o.instagram, 60, 'Instagram').replace(/^@/, ''),
    address: str(o.address, 300, 'Adres'),
    mapsUrl: url(o.mapsUrl, 'Harita linki'),
    hours: str(o.hours, 300, 'Çalışma saatleri'),
    wifiName: str(o.wifiName, 64, 'Wi-Fi adı'),
    wifiPassword: str(o.wifiPassword, 64, 'Wi-Fi şifresi'),
    note: localized(o.note, 400, 'Not'),
  };
  return Object.fromEntries(Object.entries(out).filter(([, x]) => (typeof x === 'string' ? x : Object.keys(x as object).length))) as VenueInfo;
};

// ---------- images (logo, dish photos) ----------

const IMAGE_TYPES: [string, (b: Uint8Array) => boolean][] = [
  ['image/webp', (b) => b.length > 12 && b[0] === 0x52 && b[1] === 0x49 && b[2] === 0x46 && b[3] === 0x46 && b[8] === 0x57 && b[9] === 0x45 && b[10] === 0x42 && b[11] === 0x50],
  ['image/jpeg', (b) => b[0] === 0xff && b[1] === 0xd8 && b[2] === 0xff],
  ['image/png', (b) => b[0] === 0x89 && b[1] === 0x50 && b[2] === 0x4e && b[3] === 0x47],
];

/** A browser-resized image sent as a data URL; the bytes, not the claimed type, decide what it is. */
function imageData(v: unknown, maxBytes: number, field: string): {mime: string; bytes: ArrayBuffer} {
  const m = typeof v === 'string' ? /^data:image\/[a-z+]+;base64,([A-Za-z0-9+/]+={0,2})$/.exec(v) : null;
  if (!m) fail(400, `${field} okunamadı.`);
  let bin = '';
  try {
    bin = atob(m![1]);
  } catch {
    fail(400, `${field} okunamadı.`);
  }
  if (bin.length > maxBytes) fail(413, `${field} çok büyük.`);
  const bytes = Uint8Array.from(bin, (ch) => ch.charCodeAt(0));
  const type = IMAGE_TYPES.find(([, test]) => test(bytes));
  if (!type) fail(400, `${field} JPEG, PNG ya da WebP olmalı.`);
  return {mime: type![0], bytes: bytes.buffer};
}

/** Deletes the venue's images that neither its logo nor any of its dishes use any more. */
const dropUnusedImages = (env: Env, venueId: string) =>
  env.DB.prepare(
    'DELETE FROM images WHERE venue_id = ?1 AND id NOT IN (SELECT photo FROM items WHERE venue_id = ?1 AND photo IS NOT NULL) AND id IS NOT (SELECT logo FROM venues WHERE id = ?1) AND id IS NOT (SELECT cover FROM venues WHERE id = ?1)',
  ).bind(venueId);

// ---------- access checks ----------

const needUser = (c: Ctx): SessionUser => c.user ?? fail(401, 'Oturum açmanız gerekiyor.');
const needAdmin = (c: Ctx): SessionUser => {
  const u = needUser(c);
  if (u.role !== 'admin') fail(403, 'Bu işlem için yetkiniz yok.');
  return u;
};

async function needVenue(c: Ctx, venueId: string) {
  const u = needUser(c);
  if (!canEditVenue(u, venueId)) fail(403, 'Bu işletmeye erişiminiz yok.');
  return (await venueBy(c.env, 'id', venueId)) ?? fail(404, 'İşletme bulunamadı.');
}

async function venueOf(c: Ctx, table: 'categories' | 'items', id: string) {
  const row = await c.env.DB.prepare(`SELECT venue_id FROM ${table} WHERE id = ?`).bind(id).first<{venue_id: string}>();
  if (!row) fail(404, 'Kayıt bulunamadı.');
  await needVenue(c, row!.venue_id);
  return row!.venue_id;
}

const touch = (env: Env, venueId: string) => env.DB.prepare('UPDATE venues SET updated_at = ? WHERE id = ?').bind(now(), venueId);

function setupLink(req: Request, token: string) {
  return `${new URL(req.url).origin}/panel?kurulum=${encodeURIComponent(token)}`;
}

async function issueSetup(env: Env, userId: string) {
  const token = randomToken();
  await env.DB.prepare('UPDATE users SET setup_token_hash = ?, setup_expires = ? WHERE id = ?')
    .bind(await sha256(token), now() + SETUP_SECONDS, userId)
    .run();
  return token;
}

// ---------- handlers ----------

const DUMMY_HASH = 'pbkdf2$100000$AAAAAAAAAAAAAAAAAAAAAA==$AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAA=';

const routes: [string, string, Handler][] = [
  [
    'POST',
    'login',
    async (c) => {
      const email = str(c.body.email, 200, 'E-posta').toLowerCase();
      const password = typeof c.body.password === 'string' ? c.body.password : '';
      const u = await c.env.DB.prepare('SELECT id, pass_hash, failed_logins, locked_until FROM users WHERE email = ?')
        .bind(email)
        .first<{id: string; pass_hash: string | null; failed_logins: number; locked_until: number | null}>();
      if (u?.locked_until && u.locked_until > now()) fail(429, 'Çok fazla hatalı deneme. 15 dakika sonra tekrar deneyin.');
      const ok = await verifyPassword(password, u?.pass_hash ?? DUMMY_HASH);
      if (!u || !ok) {
        if (u) {
          const fails = u.failed_logins + 1;
          await c.env.DB.prepare('UPDATE users SET failed_logins = ?, locked_until = ? WHERE id = ?')
            .bind(fails >= 10 ? 0 : fails, fails >= 10 ? now() + 15 * 60 : null, u.id)
            .run();
        }
        fail(401, 'E-posta veya şifre hatalı.');
      }
      await c.env.DB.prepare('UPDATE users SET failed_logins = 0, locked_until = NULL WHERE id = ?').bind(u!.id).run();
      return json({ok: true}, 200, {'set-cookie': await startSession(c.env, c.req, u!.id)});
    },
  ],
  ['POST', 'logout', async (c) => json({ok: true}, 200, {'set-cookie': await endSession(c.env, c.req)})],
  [
    'GET',
    'me',
    async (c) => {
      if (!c.user) return json({user: null});
      const venues = c.user.role === 'admin' ? await listVenues(c.env) : c.user.venueId ? [await venueBy(c.env, 'id', c.user.venueId)].filter(Boolean) : [];
      return json({user: c.user, venues});
    },
  ],
  [
    'GET',
    'setup',
    async (c) => {
      const token = new URL(c.req.url).searchParams.get('token') ?? '';
      const u = await c.env.DB.prepare(
        'SELECT u.email, u.role, v.name AS venue FROM users u LEFT JOIN venues v ON v.id = u.venue_id WHERE u.setup_token_hash = ? AND u.setup_expires > ?',
      )
        .bind(await sha256(token), now())
        .first<{email: string | null; role: string; venue: string | null}>();
      if (!u) fail(404, 'Bu link geçersiz ya da süresi dolmuş. Likya Studios’tan yeni link isteyin.');
      return json(u);
    },
  ],
  [
    'POST',
    'setup',
    async (c) => {
      const token = str(c.body.token, 200, 'Link');
      const password = checkPasswordRules(c.body.password);
      const u = await c.env.DB.prepare('SELECT id, email FROM users WHERE setup_token_hash = ? AND setup_expires > ?')
        .bind(await sha256(token), now())
        .first<{id: string; email: string | null}>();
      if (!u) fail(404, 'Bu link geçersiz ya da süresi dolmuş. Likya Studios’tan yeni link isteyin.');
      let email = u!.email;
      if (!email) {
        email = str(c.body.email, 200, 'E-posta').toLowerCase();
        if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) fail(400, 'Geçerli bir e-posta adresi yazın.');
        const taken = await c.env.DB.prepare('SELECT 1 FROM users WHERE email = ? AND id != ?').bind(email, u!.id).first();
        if (taken) fail(409, 'Bu e-posta adresiyle zaten bir hesap var.');
      }
      await c.env.DB.batch([
        c.env.DB.prepare('UPDATE users SET email = ?, pass_hash = ?, setup_token_hash = NULL, setup_expires = NULL, failed_logins = 0, locked_until = NULL WHERE id = ?').bind(
          email,
          await hashPassword(password),
          u!.id,
        ),
        c.env.DB.prepare('DELETE FROM sessions WHERE user_id = ?').bind(u!.id),
      ]);
      return json({ok: true}, 200, {'set-cookie': await startSession(c.env, c.req, u!.id)});
    },
  ],
  [
    'POST',
    'password',
    async (c) => {
      const u = needUser(c);
      const current = typeof c.body.current === 'string' ? c.body.current : '';
      const next = checkPasswordRules(c.body.next);
      const row = await c.env.DB.prepare('SELECT pass_hash FROM users WHERE id = ?').bind(u.id).first<{pass_hash: string | null}>();
      if (!(await verifyPassword(current, row?.pass_hash ?? null))) fail(400, 'Mevcut şifre hatalı.');
      await c.env.DB.batch([
        c.env.DB.prepare('UPDATE users SET pass_hash = ? WHERE id = ?').bind(await hashPassword(next), u.id),
        c.env.DB.prepare('DELETE FROM sessions WHERE user_id = ?').bind(u.id),
      ]);
      return json({ok: true}, 200, {'set-cookie': await startSession(c.env, c.req, u.id)});
    },
  ],
  ['GET', 'venues/:id', async (c) => json(await loadMenu(c.env, await needVenue(c, c.params[0])))],
  [
    'PATCH',
    'venues/:id',
    async (c) => {
      const v = await needVenue(c, c.params[0]);
      const b = c.body;
      const name = b.name !== undefined ? str(b.name, 120, 'İşletme adı') || fail(400, 'İşletme adı boş olamaz.') : v.name;
      const l = b.langs !== undefined ? langs(b.langs) : v.langs;
      const def = b.defaultLang !== undefined ? (isLang(b.defaultLang) ? b.defaultLang : fail(400, 'Ana dil geçersiz.')) : v.defaultLang;
      if (!l.includes(def as MenuLang)) fail(400, 'Ana dil, seçili diller arasında olmalı.');
      const inf = b.info !== undefined ? info(b.info) : v.info;
      const published = b.published !== undefined ? !!b.published : v.published;
      let accent = v.accent;
      if (b.accent !== undefined) {
        const a = typeof b.accent === 'string' ? b.accent.trim().toLowerCase() : '';
        if (a && !ACCENT_RE.test(a)) fail(400, 'Renk #RRGGBB biçiminde olmalı.');
        accent = a || null;
      }
      let theme = v.theme;
      if (b.theme !== undefined) {
        if (b.theme !== null && !isTheme(b.theme)) fail(400, 'Tema geçersiz.');
        theme = b.theme === 'klasik' ? null : (b.theme as typeof theme);
      }
      await c.env.DB.prepare('UPDATE venues SET name = ?, langs = ?, default_lang = ?, info = ?, published = ?, accent = ?, theme = ?, updated_at = ? WHERE id = ?')
        .bind(name, JSON.stringify(l), def, JSON.stringify(inf), published ? 1 : 0, accent, theme, now(), v.id)
        .run();
      return json(await venueBy(c.env, 'id', v.id));
    },
  ],
  [
    'POST',
    'venues/:id/categories',
    async (c) => {
      const v = await needVenue(c, c.params[0]);
      const name = localized(c.body.name, 80, 'Kategori adı');
      if (!Object.keys(name).length) fail(400, 'Kategori adı boş olamaz.');
      const max = await c.env.DB.prepare('SELECT COALESCE(MAX(sort), -1) AS m FROM categories WHERE venue_id = ?').bind(v.id).first<{m: number}>();
      const id = newId();
      await c.env.DB.batch([
        c.env.DB.prepare('INSERT INTO categories (id, venue_id, sort, name) VALUES (?, ?, ?, ?)').bind(id, v.id, (max?.m ?? -1) + 1, JSON.stringify(name)),
        touch(c.env, v.id),
      ]);
      return json({id}, 201);
    },
  ],
  [
    'PATCH',
    'categories/:id',
    async (c) => {
      const venueId = await venueOf(c, 'categories', c.params[0]);
      const sets: string[] = [];
      const vals: unknown[] = [];
      if (c.body.name !== undefined) {
        const name = localized(c.body.name, 80, 'Kategori adı');
        if (!Object.keys(name).length) fail(400, 'Kategori adı boş olamaz.');
        sets.push('name = ?');
        vals.push(JSON.stringify(name));
      }
      if (c.body.hidden !== undefined) {
        sets.push('hidden = ?');
        vals.push(c.body.hidden ? 1 : 0);
      }
      if (!sets.length) fail(400, 'Değişiklik yok.');
      await c.env.DB.batch([c.env.DB.prepare(`UPDATE categories SET ${sets.join(', ')} WHERE id = ?`).bind(...vals, c.params[0]), touch(c.env, venueId)]);
      return json({ok: true});
    },
  ],
  [
    'DELETE',
    'categories/:id',
    async (c) => {
      const venueId = await venueOf(c, 'categories', c.params[0]);
      await c.env.DB.batch([
        c.env.DB.prepare('DELETE FROM items WHERE category_id = ?').bind(c.params[0]),
        c.env.DB.prepare('DELETE FROM categories WHERE id = ?').bind(c.params[0]),
        dropUnusedImages(c.env, venueId),
        touch(c.env, venueId),
      ]);
      return json({ok: true});
    },
  ],
  [
    'POST',
    'venues/:id/items',
    async (c) => {
      const v = await needVenue(c, c.params[0]);
      const categoryId = str(c.body.categoryId, 40, 'Kategori');
      const cat = await c.env.DB.prepare('SELECT 1 FROM categories WHERE id = ? AND venue_id = ?').bind(categoryId, v.id).first();
      if (!cat) fail(400, 'Kategori bulunamadı.');
      const name = localized(c.body.name, 120, 'Ürün adı');
      if (!Object.keys(name).length) fail(400, 'Ürün adı boş olamaz.');
      const max = await c.env.DB.prepare('SELECT COALESCE(MAX(sort), -1) AS m FROM items WHERE category_id = ?').bind(categoryId).first<{m: number}>();
      const id = newId();
      await c.env.DB.batch([
        c.env.DB.prepare(
          'INSERT INTO items (id, venue_id, category_id, sort, name, description, price_cents, allergens, tags, updated_at) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)',
        ).bind(
          id,
          v.id,
          categoryId,
          (max?.m ?? -1) + 1,
          JSON.stringify(name),
          JSON.stringify(localized(c.body.description, 400, 'Açıklama')),
          price(c.body.priceCents),
          JSON.stringify(codes(c.body.allergens, ALLERGENS.map((a) => a.code), 'Alerjenler')),
          JSON.stringify(codes(c.body.tags, TAGS.map((t) => t.code), 'Etiketler')),
          now(),
        ),
        touch(c.env, v.id),
      ]);
      return json({id}, 201);
    },
  ],
  [
    'PATCH',
    'items/:id',
    async (c) => {
      const venueId = await venueOf(c, 'items', c.params[0]);
      const b = c.body;
      const sets: string[] = [];
      const vals: unknown[] = [];
      const add = (col: string, val: unknown) => {
        sets.push(`${col} = ?`);
        vals.push(val);
      };
      if (b.name !== undefined) {
        const name = localized(b.name, 120, 'Ürün adı');
        if (!Object.keys(name).length) fail(400, 'Ürün adı boş olamaz.');
        add('name', JSON.stringify(name));
      }
      if (b.description !== undefined) add('description', JSON.stringify(localized(b.description, 400, 'Açıklama')));
      if (b.priceCents !== undefined) add('price_cents', price(b.priceCents));
      if (b.allergens !== undefined) add('allergens', JSON.stringify(codes(b.allergens, ALLERGENS.map((a) => a.code), 'Alerjenler')));
      if (b.tags !== undefined) add('tags', JSON.stringify(codes(b.tags, TAGS.map((t) => t.code), 'Etiketler')));
      if (b.soldOut !== undefined) add('sold_out', b.soldOut ? 1 : 0);
      if (b.hidden !== undefined) add('hidden', b.hidden ? 1 : 0);
      if (b.categoryId !== undefined) {
        const cat = await c.env.DB.prepare('SELECT 1 FROM categories WHERE id = ? AND venue_id = ?').bind(str(b.categoryId, 40, 'Kategori'), venueId).first();
        if (!cat) fail(400, 'Kategori bulunamadı.');
        add('category_id', b.categoryId);
      }
      if (!sets.length) fail(400, 'Değişiklik yok.');
      add('updated_at', now());
      await c.env.DB.batch([c.env.DB.prepare(`UPDATE items SET ${sets.join(', ')} WHERE id = ?`).bind(...vals, c.params[0]), touch(c.env, venueId)]);
      return json({ok: true});
    },
  ],
  [
    'DELETE',
    'items/:id',
    async (c) => {
      const venueId = await venueOf(c, 'items', c.params[0]);
      await c.env.DB.batch([c.env.DB.prepare('DELETE FROM items WHERE id = ?').bind(c.params[0]), dropUnusedImages(c.env, venueId), touch(c.env, venueId)]);
      return json({ok: true});
    },
  ],
  [
    'PUT',
    'items/:id/photo',
    async (c) => {
      const venueId = await venueOf(c, 'items', c.params[0]);
      const full = imageData(c.body.image, 450_000, 'Fotoğraf');
      const thumb = imageData(c.body.thumb, 60_000, 'Küçük fotoğraf');
      const id = newId();
      await c.env.DB.batch([
        c.env.DB.prepare('INSERT INTO images (id, venue_id, mime, bytes, thumb, created_at) VALUES (?, ?, ?, ?, ?, ?)').bind(id, venueId, full.mime, full.bytes, thumb.bytes, now()),
        c.env.DB.prepare('UPDATE items SET photo = ?, updated_at = ? WHERE id = ?').bind(id, now(), c.params[0]),
        dropUnusedImages(c.env, venueId),
        touch(c.env, venueId),
      ]);
      return json({photo: id});
    },
  ],
  [
    'DELETE',
    'items/:id/photo',
    async (c) => {
      const venueId = await venueOf(c, 'items', c.params[0]);
      await c.env.DB.batch([
        c.env.DB.prepare('UPDATE items SET photo = NULL, updated_at = ? WHERE id = ?').bind(now(), c.params[0]),
        dropUnusedImages(c.env, venueId),
        touch(c.env, venueId),
      ]);
      return json({ok: true});
    },
  ],
  [
    'PUT',
    'venues/:id/cover',
    async (c) => {
      const v = await needVenue(c, c.params[0]);
      const img = imageData(c.body.image, 450_000, 'Kapak fotoğrafı');
      const id = newId();
      await c.env.DB.batch([
        c.env.DB.prepare('INSERT INTO images (id, venue_id, mime, bytes, created_at) VALUES (?, ?, ?, ?, ?)').bind(id, v.id, img.mime, img.bytes, now()),
        c.env.DB.prepare('UPDATE venues SET cover = ?, updated_at = ? WHERE id = ?').bind(id, now(), v.id),
        dropUnusedImages(c.env, v.id),
      ]);
      return json(await venueBy(c.env, 'id', v.id));
    },
  ],
  [
    'DELETE',
    'venues/:id/cover',
    async (c) => {
      const v = await needVenue(c, c.params[0]);
      await c.env.DB.batch([c.env.DB.prepare('UPDATE venues SET cover = NULL, updated_at = ? WHERE id = ?').bind(now(), v.id), dropUnusedImages(c.env, v.id)]);
      return json(await venueBy(c.env, 'id', v.id));
    },
  ],
  [
    'PUT',
    'venues/:id/logo',
    async (c) => {
      const v = await needVenue(c, c.params[0]);
      const img = imageData(c.body.image, 300_000, 'Logo');
      const id = newId();
      await c.env.DB.batch([
        c.env.DB.prepare('INSERT INTO images (id, venue_id, mime, bytes, created_at) VALUES (?, ?, ?, ?, ?)').bind(id, v.id, img.mime, img.bytes, now()),
        c.env.DB.prepare('UPDATE venues SET logo = ?, updated_at = ? WHERE id = ?').bind(id, now(), v.id),
        dropUnusedImages(c.env, v.id),
      ]);
      return json(await venueBy(c.env, 'id', v.id));
    },
  ],
  [
    'DELETE',
    'venues/:id/logo',
    async (c) => {
      const v = await needVenue(c, c.params[0]);
      await c.env.DB.batch([c.env.DB.prepare('UPDATE venues SET logo = NULL, updated_at = ? WHERE id = ?').bind(now(), v.id), dropUnusedImages(c.env, v.id)]);
      return json(await venueBy(c.env, 'id', v.id));
    },
  ],
  [
    'POST',
    'venues/:id/reorder',
    async (c) => {
      const v = await needVenue(c, c.params[0]);
      const table = c.body.kind === 'categories' ? 'categories' : c.body.kind === 'items' ? 'items' : fail(400, 'Sıralama türü geçersiz.');
      const ids = Array.isArray(c.body.ids) ? (c.body.ids as unknown[]).filter((x): x is string => typeof x === 'string').slice(0, 500) : [];
      // One statement for the whole list (the Workers Free plan allows ~50 queries per request).
      await c.env.DB.batch([
        c.env.DB.prepare(
          `UPDATE ${table} SET sort = (SELECT j.key FROM json_each(?1) j WHERE j.value = ${table}.id) WHERE venue_id = ?2 AND id IN (SELECT value FROM json_each(?1))`,
        ).bind(JSON.stringify(ids), v.id),
        touch(c.env, v.id),
      ]);
      return json({ok: true});
    },
  ],
  // ----- paper menu → digital menu (Workers AI) -----
  [
    'GET',
    'venues/:id/ai',
    async (c) => {
      const v = await needVenue(c, c.params[0]);
      const admin = c.user!.role === 'admin';
      return json({
        ...(await remainingToday(c.env, v.id)),
        unlimited: admin,
        budgetLeft: admin ? Math.max(0, DAILY_NEURON_BUDGET - (await usedNeuronsToday(c.env))) : undefined,
      });
    },
  ],
  [
    'POST',
    'venues/:id/scan',
    async (c) => {
      const v = await needVenue(c, c.params[0]);
      const images = Array.isArray(c.body.images) ? (c.body.images as unknown[]) : [];
      if (!images.length) fail(400, 'En az bir fotoğraf seçin.');
      if (images.length > 4) fail(400, 'Bir seferde en fazla 4 fotoğraf okunabilir.');
      for (const img of images)
        if (typeof img !== 'string' || !/^data:image\/(jpeg|png|webp);base64,[A-Za-z0-9+/=]+$/.test(img) || img.length > 2_500_000)
          fail(400, 'Fotoğraflardan biri okunamadı. JPEG ya da PNG kullanın.');
      await checkVenueLimit(c.env, v.id, 'scan', c.user!.role === 'admin');
      await ensureBudget(c.env, images.length);
      await countVenueUse(c.env, v.id, 'scan');
      try {
        const merged: DraftCategory[] = [];
        let language = '';
        for (const img of images as string[]) {
          const r = await readMenuPhoto(c.env, img);
          language ||= r.language;
          for (const cat of r.categories) {
            const same = merged.find((m) => m.name.toLocaleLowerCase('tr') === cat.name.toLocaleLowerCase('tr'));
            if (same) same.items.push(...cat.items);
            else merged.push(cat);
          }
        }
        if (!merged.length) fail(422, 'Fotoğrafta menü bulunamadı. Menünün tamamı görünecek şekilde, düz ve aydınlık bir fotoğraf çekin.');
        return json({language, categories: merged});
      } catch (e) {
        await refundVenueUse(c.env, v.id, 'scan');
        throw e;
      }
    },
  ],
  [
    'POST',
    'venues/:id/translate',
    async (c) => {
      const v = await needVenue(c, c.params[0]);
      const from = isLang(c.body.from) ? c.body.from : v.defaultLang;
      const texts = Array.isArray(c.body.texts) ? (c.body.texts as unknown[]).map((t) => (typeof t === 'string' ? t.slice(0, 400) : '')) : [];
      if (!texts.length) fail(400, 'Çevrilecek metin yok.');
      if (texts.length > 400 || texts.join('').length > 30_000) fail(400, 'Bir seferde çevrilecek metin çok uzun.');
      await checkVenueLimit(c.env, v.id, 'translate', c.user!.role === 'admin');
      await countVenueUse(c.env, v.id, 'translate');
      try {
        const translations: Partial<Record<MenuLang, string[]>> = {};
        for (const to of v.langs.filter((l) => l !== from)) translations[to] = await translateTexts(c.env, texts, from, to);
        return json({from, translations});
      } catch (e) {
        await refundVenueUse(c.env, v.id, 'translate');
        throw e;
      }
    },
  ],
  [
    'POST',
    'venues/:id/fill-translations',
    async (c) => {
      const v = await needVenue(c, c.params[0]);
      const menu = await loadMenu(c.env, v);
      const from = v.defaultLang;
      type Slot = {table: 'categories' | 'items'; id: string; field: 'name' | 'description'; value: Localized};
      const slots: Slot[] = [
        ...menu.categories.map((x) => ({table: 'categories' as const, id: x.id, field: 'name' as const, value: x.name})),
        ...menu.items.flatMap((x) => [
          {table: 'items' as const, id: x.id, field: 'name' as const, value: x.name},
          {table: 'items' as const, id: x.id, field: 'description' as const, value: x.description},
        ]),
      ].filter((s) => s.value[from]?.trim());
      const targets = v.langs.filter((l) => l !== from);
      const work = targets.map((to) => ({to, slots: slots.filter((s) => !s.value[to]?.trim())})).filter((w) => w.slots.length);
      if (!work.length) return json({filled: 0});
      await checkVenueLimit(c.env, v.id, 'translate', c.user!.role === 'admin');
      await countVenueUse(c.env, v.id, 'translate');
      let filled = 0;
      try {
        for (const w of work) {
          const list = w.slots.slice(0, 400);
          const out = await translateTexts(c.env, list.map((s) => s.value[from]!), from, w.to);
          list.forEach((s, i) => {
            s.value[w.to] = out[i];
            filled++;
          });
        }
      } catch (e) {
        await refundVenueUse(c.env, v.id, 'translate');
        throw e;
      }
      const groups = new Map<string, {id: string; v: string}[]>();
      for (const s of slots) {
        const k = `${s.table}.${s.field}`;
        groups.set(k, [...(groups.get(k) ?? []), {id: s.id, v: JSON.stringify(s.value)}]);
      }
      await c.env.DB.batch([
        ...[...groups].map(([k, rows]) => {
          const [table, field] = k.split('.');
          return c.env.DB.prepare(
            `UPDATE ${table} SET ${field} = (SELECT json_extract(j.value, '$.v') FROM json_each(?1) j WHERE json_extract(j.value, '$.id') = ${table}.id) WHERE venue_id = ?2 AND id IN (SELECT json_extract(value, '$.id') FROM json_each(?1))`,
          ).bind(JSON.stringify(rows), v.id);
        }),
        touch(c.env, v.id),
      ]);
      return json({filled});
    },
  ],
  [
    'POST',
    'venues/:id/import',
    async (c) => {
      const v = await needVenue(c, c.params[0]);
      const mode = c.body.mode === 'replace' ? 'replace' : 'append';
      const cats = Array.isArray(c.body.categories) ? (c.body.categories as unknown[]).slice(0, 60) : [];
      type In = {name: Localized; items: {name: Localized; description: Localized; priceCents: number | null}[]};
      const clean: In[] = cats
        .map((raw) => {
          const r = (raw ?? {}) as Record<string, unknown>;
          const items = (Array.isArray(r.items) ? (r.items as unknown[]) : []).slice(0, 200).map((ri) => {
            const i = (ri ?? {}) as Record<string, unknown>;
            return {name: localized(i.name, 120, 'Ürün adı'), description: localized(i.description, 400, 'Açıklama'), priceCents: price(i.priceCents)};
          });
          return {name: localized(r.name, 80, 'Kategori adı'), items: items.filter((i) => Object.keys(i.name).length)};
        })
        .filter((x) => Object.keys(x.name).length && x.items.length);
      if (!clean.length) fail(400, 'Aktarılacak ürün yok.');
      if (clean.reduce((n, x) => n + x.items.length, 0) > 600) fail(400, 'Bir seferde en fazla 600 ürün aktarılabilir.');

      const stmts: D1PreparedStatement[] = [];
      const newCats: {id: string; sort: number; name: string}[] = [];
      const newItems: {id: string; cat: string; sort: number; name: string; description: string; price: number | null}[] = [];
      let existing = (await loadMenu(c.env, v)).categories;
      if (mode === 'replace') {
        stmts.push(c.env.DB.prepare('DELETE FROM items WHERE venue_id = ?').bind(v.id), c.env.DB.prepare('DELETE FROM categories WHERE venue_id = ?').bind(v.id));
        existing = [];
      }
      const key = (t: Localized) => (t[v.defaultLang] ?? Object.values(t)[0] ?? '').toLocaleLowerCase('tr').trim();
      let catSort = existing.reduce((m, x) => Math.max(m, x.sort), -1) + 1;
      const itemSort = new Map<string, number>();
      if (mode === 'append') {
        const rows = await c.env.DB.prepare('SELECT category_id, MAX(sort) AS m FROM items WHERE venue_id = ? GROUP BY category_id').bind(v.id).all<{category_id: string; m: number}>();
        for (const r of rows.results) itemSort.set(r.category_id, r.m + 1);
      }
      let count = 0;
      for (const cat of clean) {
        let catId = existing.find((e) => key(e.name) === key(cat.name))?.id;
        if (!catId) {
          catId = newId();
          newCats.push({id: catId, sort: catSort++, name: JSON.stringify(cat.name)});
          existing.push({id: catId, sort: catSort, name: cat.name, hidden: false});
        }
        for (const it of cat.items) {
          const sort = itemSort.get(catId) ?? 0;
          itemSort.set(catId, sort + 1);
          newItems.push({id: newId(), cat: catId, sort, name: JSON.stringify(it.name), description: JSON.stringify(it.description), price: it.priceCents});
          count++;
        }
      }
      // Rows go in as one JSON parameter each, so the whole import is a handful of queries.
      if (newCats.length)
        stmts.push(
          c.env.DB.prepare(
            "INSERT INTO categories (id, venue_id, sort, name) SELECT json_extract(value, '$.id'), ?2, json_extract(value, '$.sort'), json_extract(value, '$.name') FROM json_each(?1)",
          ).bind(JSON.stringify(newCats), v.id),
        );
      stmts.push(
        c.env.DB.prepare(
          "INSERT INTO items (id, venue_id, category_id, sort, name, description, price_cents, updated_at) SELECT json_extract(value, '$.id'), ?2, json_extract(value, '$.cat'), json_extract(value, '$.sort'), json_extract(value, '$.name'), json_extract(value, '$.description'), json_extract(value, '$.price'), ?3 FROM json_each(?1)",
        ).bind(JSON.stringify(newItems), v.id, now()),
      );
      if (mode === 'replace') stmts.push(dropUnusedImages(c.env, v.id));
      stmts.push(touch(c.env, v.id));
      // A single batch is one transaction, so "replace" never leaves a half-empty menu.
      await c.env.DB.batch(stmts);
      return json({imported: count, mode});
    },
  ],
  // ----- admin (Likya Studios) -----
  [
    'POST',
    'admin/venues',
    async (c) => {
      needAdmin(c);
      const name = str(c.body.name, 120, 'İşletme adı') || fail(400, 'İşletme adı boş olamaz.');
      const slug = str(c.body.slug, 48, 'Adres');
      if (!SLUG_RE.test(slug)) fail(400, 'Adres yalnızca küçük harf, rakam ve tire içerebilir.');
      if (RESERVED_SLUGS.includes(slug)) fail(400, 'Bu adres kullanılamaz; başka bir adres seçin.');
      if (await venueBy(c.env, 'slug', slug)) fail(409, 'Bu adres kullanılıyor.');
      const l = c.body.langs !== undefined ? langs(c.body.langs) : (['tr'] as MenuLang[]);
      const id = newId();
      await c.env.DB.prepare('INSERT INTO venues (id, slug, name, langs, default_lang, created_at, updated_at) VALUES (?, ?, ?, ?, ?, ?, ?)')
        .bind(id, slug, name, JSON.stringify(l), l[0], now(), now())
        .run();
      return json(await venueBy(c.env, 'id', id), 201);
    },
  ],
  [
    'GET',
    'admin/overview',
    async (c) => {
      needAdmin(c);
      // One query for the whole list: how far each venue is from ready.
      const rows = await c.env.DB.prepare(
        `SELECT v.id,
          (SELECT COUNT(*) FROM items i WHERE i.venue_id = v.id) AS items,
          (SELECT COUNT(*) FROM items i WHERE i.venue_id = v.id AND i.photo IS NOT NULL) AS photos,
          (SELECT COUNT(*) FROM items i WHERE i.venue_id = v.id AND i.price_cents IS NULL) AS noPrice,
          (SELECT COUNT(*) FROM items i, json_each(v.langs) l WHERE i.venue_id = v.id AND COALESCE(json_extract(i.name, '$.' || l.value), '') = '') AS gaps,
          (SELECT COUNT(*) FROM users u WHERE u.venue_id = v.id AND u.pass_hash IS NOT NULL) AS owners,
          (SELECT COUNT(*) FROM users u WHERE u.venue_id = v.id AND u.pass_hash IS NULL) AS pending
        FROM venues v`,
      ).all();
      return json(rows.results);
    },
  ],
  [
    'DELETE',
    'admin/venues/:id',
    async (c) => {
      needAdmin(c);
      const v = (await venueBy(c.env, 'id', c.params[0])) ?? fail(404, 'İşletme bulunamadı.');
      if (c.body.confirm !== v.slug) fail(400, 'Silmek için işletmenin adresini aynen yazın.');
      const owners = "SELECT id FROM users WHERE venue_id = ?1 AND role = 'owner'";
      await c.env.DB.batch([
        c.env.DB.prepare(`DELETE FROM sessions WHERE user_id IN (${owners})`).bind(v.id),
        c.env.DB.prepare("DELETE FROM users WHERE venue_id = ?1 AND role = 'owner'").bind(v.id),
        c.env.DB.prepare('DELETE FROM images WHERE venue_id = ?').bind(v.id),
        c.env.DB.prepare('DELETE FROM items WHERE venue_id = ?').bind(v.id),
        c.env.DB.prepare('DELETE FROM categories WHERE venue_id = ?').bind(v.id),
        c.env.DB.prepare('DELETE FROM ai_venue_daily WHERE venue_id = ?').bind(v.id),
        c.env.DB.prepare('DELETE FROM venues WHERE id = ?').bind(v.id),
      ]);
      return json({ok: true});
    },
  ],
  [
    'GET',
    'admin/users',
    async (c) => {
      needAdmin(c);
      const venueId = new URL(c.req.url).searchParams.get('venueId');
      const q = venueId
        ? c.env.DB.prepare('SELECT id, email, role, venue_id, pass_hash IS NOT NULL AS active, setup_expires FROM users WHERE venue_id = ? ORDER BY created_at').bind(venueId)
        : c.env.DB.prepare('SELECT id, email, role, venue_id, pass_hash IS NOT NULL AS active, setup_expires FROM users ORDER BY role, created_at');
      return json((await q.all()).results);
    },
  ],
  [
    'POST',
    'admin/invites',
    async (c) => {
      needAdmin(c);
      const role = c.body.role === 'admin' ? 'admin' : 'owner';
      const venueId = role === 'owner' ? str(c.body.venueId, 40, 'İşletme') : null;
      if (role === 'owner' && !(await venueBy(c.env, 'id', venueId!))) fail(400, 'İşletme bulunamadı.');
      const email = str(c.body.email, 200, 'E-posta').toLowerCase() || null;
      if (email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) fail(400, 'Geçerli bir e-posta adresi yazın.');
      if (email && (await c.env.DB.prepare('SELECT 1 FROM users WHERE email = ?').bind(email).first())) fail(409, 'Bu e-posta adresiyle zaten bir hesap var.');
      const id = newId();
      await c.env.DB.prepare('INSERT INTO users (id, email, role, venue_id, created_at) VALUES (?, ?, ?, ?, ?)').bind(id, email, role, venueId, now()).run();
      return json({id, link: setupLink(c.req, await issueSetup(c.env, id))}, 201);
    },
  ],
  [
    'POST',
    'admin/users/:id/reset',
    async (c) => {
      needAdmin(c);
      const u = await c.env.DB.prepare('SELECT id FROM users WHERE id = ?').bind(c.params[0]).first<{id: string}>();
      if (!u) fail(404, 'Hesap bulunamadı.');
      return json({link: setupLink(c.req, await issueSetup(c.env, u!.id))});
    },
  ],
  [
    'DELETE',
    'admin/users/:id',
    async (c) => {
      const me = needAdmin(c);
      if (c.params[0] === me.id) fail(400, 'Kendi hesabınızı silemezsiniz.');
      await c.env.DB.prepare('DELETE FROM users WHERE id = ?').bind(c.params[0]).run();
      return json({ok: true});
    },
  ],
];

function match(pattern: string, path: string): string[] | null {
  const a = pattern.split('/');
  const b = path.split('/');
  if (a.length !== b.length) return null;
  const params: string[] = [];
  for (let i = 0; i < a.length; i++) {
    if (a[i] === ':id') {
      if (!/^[a-z0-9]{1,40}$/i.test(b[i])) return null;
      params.push(b[i]);
    } else if (a[i] !== b[i]) return null;
  }
  return params;
}

export const onRequest: PagesFunction<Env> = async ({request, env}) => {
  try {
    const url = new URL(request.url);
    const path = url.pathname.replace(/^\/api\/?/, '').replace(/\/+$/, '');
    const method = request.method.toUpperCase();
    // Writes must come from our own pages (blocks cross-site form posts).
    if (method !== 'GET') {
      const origin = request.headers.get('origin');
      if (origin && origin !== url.origin) fail(403, 'İzin verilmeyen kaynak.');
      if (!(request.headers.get('content-type') ?? '').includes('application/json')) fail(415, 'JSON bekleniyor.');
    }
    for (const [m, pattern, handler] of routes) {
      if (m !== method) continue;
      const params = match(pattern, path);
      if (!params) continue;
      let body: Record<string, unknown> = {};
      if (method !== 'GET') {
        const text = await request.text();
        const limit = path.endsWith('/scan') ? 10_500_000 : /\/(photo|logo|cover)$/.test(path) ? 800_000 : 200_000;
        if (text.length > limit) fail(413, 'İstek çok büyük.');
        try {
          body = text ? JSON.parse(text) : {};
        } catch {
          fail(400, 'Geçersiz JSON.');
        }
        if (typeof body !== 'object' || body === null || Array.isArray(body)) fail(400, 'Geçersiz istek.');
      }
      return await handler({req: request, env, params, body, user: await currentUser(env, request)});
    }
    return json({error: 'Bulunamadı.'}, 404);
  } catch (e) {
    if (e instanceof HttpError) return json({error: e.message}, e.status);
    console.error(e);
    return json({error: 'Beklenmeyen bir hata oldu. Lütfen tekrar deneyin.'}, 500);
  }
};
