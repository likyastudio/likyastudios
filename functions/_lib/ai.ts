// Paper-menu reading and translation drafts with Cloudflare Workers AI.
// Cost control: every call is priced in neurons and checked against a daily budget kept
// below Cloudflare's free allocation (10,000 neurons/day), so the feature never costs money.
// Owners also get a per-venue daily limit.
import {MENU_LANGS, parsePrice, type MenuLang} from '../../src/shared/menu-model';
import type {Env} from './env';
import {fail} from './http';

// Neurons per million tokens, from Cloudflare's Workers AI pricing page.
// Tested on a tilted Turkish menu photo (Dec 2026): Gemma 4 read names and prices most accurately
// and fastest; Llama 4 Scout misspelled names, Mistral Small failed. For translations Gemma gave good
// English; Russian had some wrong words with every free model (Llama 3.3 70B too), so translations
// are always presented as drafts to check.
const MODELS = {
  gemma: {id: '@cf/google/gemma-4-26b-a4b-it', in: 9091, out: 27273},
} as const;
type ModelKey = keyof typeof MODELS;
export const VISION_MODEL: ModelKey = 'gemma';
export const TEXT_MODEL: ModelKey = 'gemma';
/** Below the 10,000 free neurons, leaving room for rounding and retries. */
export const DAILY_NEURON_BUDGET = 8_500;
export const OWNER_DAILY_LIMIT = 3;

const today = () => new Date().toISOString().slice(0, 10);

export async function usedNeuronsToday(env: Env) {
  const r = await env.DB.prepare('SELECT neurons FROM ai_daily WHERE day = ?').bind(today()).first<{neurons: number}>();
  return r?.neurons ?? 0;
}

async function reserve(env: Env, estimate: number) {
  if ((await usedNeuronsToday(env)) + estimate > DAILY_NEURON_BUDGET)
    fail(429, 'Bugünkü ücretsiz yapay zekâ kotası doldu. Yarın (Türkiye saatiyle 03.00’ten sonra) tekrar deneyin.');
}

async function record(env: Env, neurons: number) {
  await env.DB.prepare('INSERT INTO ai_daily (day, neurons) VALUES (?, ?) ON CONFLICT(day) DO UPDATE SET neurons = neurons + excluded.neurons')
    .bind(today(), Math.ceil(neurons))
    .run();
}

/** Per-venue daily limit for owners; admins are only bound by the global budget. */
export async function checkVenueLimit(env: Env, venueId: string, kind: 'scan' | 'translate', isAdmin: boolean) {
  if (isAdmin) return;
  const r = await env.DB.prepare('SELECT count FROM ai_venue_daily WHERE venue_id = ? AND day = ? AND kind = ?').bind(venueId, today(), kind).first<{count: number}>();
  if ((r?.count ?? 0) >= OWNER_DAILY_LIMIT)
    fail(429, kind === 'scan' ? `Bugünlük ${OWNER_DAILY_LIMIT} okuma hakkınız doldu. Yarın tekrar deneyin ya da menünüzü WhatsApp’tan bize gönderin.` : `Bugünlük ${OWNER_DAILY_LIMIT} otomatik çeviri hakkınız doldu. Yarın tekrar deneyin.`);
}

/** Takes back a counted use when the work failed, so owners don't lose a right to an error. */
export async function refundVenueUse(env: Env, venueId: string, kind: 'scan' | 'translate') {
  await env.DB.prepare('UPDATE ai_venue_daily SET count = MAX(0, count - 1) WHERE venue_id = ? AND day = ? AND kind = ?').bind(venueId, today(), kind).run();
}

/** Fails early when today's free budget can't cover the work, before anything is counted. */
export async function ensureBudget(env: Env, photos: number) {
  await reserve(env, photos * (2200 * MODELS[VISION_MODEL].in + 6000 * MODELS[VISION_MODEL].out) / 1_000_000);
}

export async function countVenueUse(env: Env, venueId: string, kind: 'scan' | 'translate') {
  await env.DB.prepare(
    'INSERT INTO ai_venue_daily (venue_id, day, kind, count) VALUES (?, ?, ?, 1) ON CONFLICT(venue_id, day, kind) DO UPDATE SET count = count + 1',
  )
    .bind(venueId, today(), kind)
    .run();
}

export async function remainingToday(env: Env, venueId: string) {
  const rows = await env.DB.prepare('SELECT kind, count FROM ai_venue_daily WHERE venue_id = ? AND day = ?').bind(venueId, today()).all<{kind: string; count: number}>();
  const used = (k: string) => rows.results.find((r) => r.kind === k)?.count ?? 0;
  return {scan: Math.max(0, OWNER_DAILY_LIMIT - used('scan')), translate: Math.max(0, OWNER_DAILY_LIMIT - used('translate'))};
}

type Part = {type: 'text'; text: string} | {type: 'image_url'; image_url: {url: string}};
type ChatOut = {choices?: {message?: {content?: string | null}}[]; usage?: {prompt_tokens?: number; completion_tokens?: number}; response?: string};

async function chat(env: Env, modelKey: ModelKey, system: string, user: Part[], maxTokens: number, estimateInputTokens: number): Promise<string> {
  const model = MODELS[modelKey];
  const perIn = model.in / 1_000_000;
  const perOut = model.out / 1_000_000;
  await reserve(env, estimateInputTokens * perIn + maxTokens * perOut);
  let out: ChatOut;
  try {
    out = (await env.AI.run(model.id as Parameters<Ai['run']>[0], {
      messages: [
        {role: 'system', content: system},
        {role: 'user', content: user},
      ],
      max_completion_tokens: maxTokens,
      temperature: 0.1,
      response_format: {type: 'json_object'},
      chat_template_kwargs: {enable_thinking: false},
    } as never)) as ChatOut;
  } catch (e) {
    console.error('ai.run failed', e);
    const msg = String((e as Error)?.message ?? '');
    if (/neuron|quota|limit|429/i.test(msg)) fail(429, 'Bugünkü ücretsiz yapay zekâ kotası doldu. Yarın tekrar deneyin.');
    fail(502, 'Yapay zekâ şu an yanıt vermiyor. Birkaç dakika sonra tekrar deneyin.');
  }
  const u = out!.usage ?? {};
  await record(env, (u.prompt_tokens ?? estimateInputTokens) * perIn + (u.completion_tokens ?? maxTokens) * perOut);
  return out!.choices?.[0]?.message?.content ?? out!.response ?? '';
}

function parseJson<T>(text: string): T | null {
  const cleaned = text.replace(/^```(?:json)?\s*/i, '').replace(/```\s*$/, '').trim();
  for (const candidate of [cleaned, cleaned.slice(cleaned.indexOf('{'), cleaned.lastIndexOf('}') + 1)]) {
    try {
      return JSON.parse(candidate) as T;
    } catch {
      /* try the next shape */
    }
  }
  return null;
}

// ---------- reading a menu photo ----------

export type DraftItem = {name: string; description: string; priceCents: number | null; priceText: string};
export type DraftCategory = {name: string; items: DraftItem[]};

const SCAN_SYSTEM = `You read photos of printed restaurant menus and copy them into JSON.
Return only this JSON shape:
{"language":"<ISO 639-1 code of the menu text>","categories":[{"name":"<section heading as printed>","items":[{"name":"<dish or drink name>","description":"<small text under or next to the name, or empty>","price":"<price as printed, or empty>"}]}]}
Rules:
- Copy text exactly as printed, keeping the original language, spelling and Turkish letters (ç ğ ı İ ö ş ü). Do not translate. Do not invent items.
- Matching prices is the hardest part. Photos are often tilted, so a price at the right edge can sit a little higher or lower than its item name. Follow each dotted leader line (......) from the item name all the way to the price at its end; that price belongs to that item. Every item that has a dotted leader has a price. Count items and prices in each section: they should match in number and order.
- price: the number only, as printed, without currency (for "1.250 TL" write "1.250"; for "42,50 ₺" write "42,50"). Leave empty if the item has no price.
- Keep the menu's order. Skip the restaurant name, address, slogans and footer notes such as VAT or service charge.
- Items before any heading go into a category named "Menü".`;

export async function readMenuPhoto(env: Env, dataUrl: string, modelKey: ModelKey = VISION_MODEL): Promise<{language: string; categories: DraftCategory[]}> {
  const text = await chat(env, modelKey, SCAN_SYSTEM, [{type: 'text', text: 'Copy this menu into the JSON format.'}, {type: 'image_url', image_url: {url: dataUrl}}], 6000, 2200);
  const json = parseJson<{language?: string; categories?: {name?: unknown; items?: {name?: unknown; description?: unknown; price?: unknown}[]}[]}>(text);
  if (!json?.categories) fail(422, 'Fotoğraftaki menü okunamadı. Daha net, düz ve aydınlık bir fotoğrafla tekrar deneyin.');
  const s = (v: unknown, max: number) => (typeof v === 'string' ? v.replace(/\s+/g, ' ').trim().slice(0, max) : '');
  const categories = json!.categories!
    .map((c) => ({
      name: s(c.name, 80) || 'Menü',
      items: (Array.isArray(c.items) ? c.items : [])
        .map((i) => {
          const priceText = s(i.price, 30);
          const parsed = parsePrice(priceText);
          return {name: s(i.name, 120), description: s(i.description, 400), priceCents: parsed ?? null, priceText};
        })
        .filter((i) => i.name),
    }))
    .filter((c) => c.items.length)
    .slice(0, 60);
  return {language: s(json!.language, 5).toLowerCase(), categories};
}

// ---------- translation drafts ----------

const langName = (code: MenuLang) => ({tr: 'Turkish', en: 'English', ru: 'Russian', de: 'German', fr: 'French', ar: 'Arabic'})[code] ?? MENU_LANGS.find((l) => l.code === code)!.name;

/** Translates menu texts; the result has the same length and order as `texts`. */
export async function translateTexts(env: Env, texts: string[], from: MenuLang, to: MenuLang): Promise<string[]> {
  if (!texts.length) return [];
  const system = `You translate restaurant menu texts from ${langName(from)} to ${langName(to)} for foreign guests.
Return only JSON: {"t":["...", "..."]} with exactly one translation per input, in the same order.
Rules:
- Traditional dish names (for example Haydari, Lakerda, İskender, Mantı, Baklava) stay as they are${to === 'ru' || to === 'ar' ? `, written in the ${langName(to)} alphabet` : ''}; add nothing to them.
- Descriptive names are translated (for example "Kalamar Tava" → "Fried calamari"), as are descriptions and category headings.
- Keep it short and natural, like a real printed menu. Keep numbers, sizes (35 cl, kg) and brand names.`;
  const input = JSON.stringify(texts);
  const out = await chat(env, TEXT_MODEL, system, [{type: 'text', text: input}], Math.min(8000, 200 + Math.ceil(input.length * 1.6)), Math.ceil(input.length / 2.5) + 400);
  const json = parseJson<{t?: unknown}>(out);
  const list = Array.isArray(json?.t) ? (json!.t as unknown[]) : null;
  if (!list || list.length !== texts.length) fail(422, 'Çeviri tamamlanamadı. Lütfen tekrar deneyin.');
  return list!.map((x, i) => (typeof x === 'string' && x.trim() ? x.trim().slice(0, 400) : texts[i]));
}
