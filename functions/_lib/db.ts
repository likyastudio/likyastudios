// Row <-> model mapping for venues, categories and items.
import {isTheme, type Category, type FullMenu, type Item, type Venue} from '../../src/shared/menu-model';
import type {Env} from './env';

type VenueRow = {id: string; slug: string; name: string; langs: string; default_lang: string; info: string; published: number; updated_at: number; logo: string | null; accent: string | null; theme: string | null; cover: string | null};
type CategoryRow = {id: string; sort: number; name: string; hidden: number};
type ItemRow = {
  id: string;
  category_id: string;
  sort: number;
  name: string;
  description: string;
  price_cents: number | null;
  allergens: string;
  tags: string;
  sold_out: number;
  hidden: number;
  photo: string | null;
};

const parse = <T>(s: string, fallback: T): T => {
  try {
    return JSON.parse(s) as T;
  } catch {
    return fallback;
  }
};

export const toVenue = (r: VenueRow): Venue => ({
  id: r.id,
  slug: r.slug,
  name: r.name,
  langs: parse(r.langs, ['tr']),
  defaultLang: r.default_lang as Venue['defaultLang'],
  info: parse(r.info, {}),
  published: !!r.published,
  updatedAt: r.updated_at,
  logo: r.logo ?? null,
  accent: r.accent ?? null,
  theme: isTheme(r.theme) ? r.theme : null,
  cover: r.cover ?? null,
});
const toCategory = (r: CategoryRow): Category => ({id: r.id, sort: r.sort, name: parse(r.name, {}), hidden: !!r.hidden});
const toItem = (r: ItemRow): Item => ({
  id: r.id,
  categoryId: r.category_id,
  sort: r.sort,
  name: parse(r.name, {}),
  description: parse(r.description, {}),
  priceCents: r.price_cents,
  allergens: parse(r.allergens, []),
  tags: parse(r.tags, []),
  soldOut: !!r.sold_out,
  hidden: !!r.hidden,
  photo: r.photo ?? null,
});

export async function venueBy(env: Env, field: 'id' | 'slug', value: string) {
  const r = await env.DB.prepare(`SELECT * FROM venues WHERE ${field} = ?`).bind(value).first<VenueRow>();
  return r ? toVenue(r) : null;
}

export async function loadMenu(env: Env, venue: Venue): Promise<FullMenu> {
  const [cats, items] = await env.DB.batch([
    env.DB.prepare('SELECT id, sort, name, hidden FROM categories WHERE venue_id = ? ORDER BY sort, rowid').bind(venue.id),
    env.DB.prepare(
      'SELECT id, category_id, sort, name, description, price_cents, allergens, tags, sold_out, hidden, photo FROM items WHERE venue_id = ? ORDER BY sort, rowid',
    ).bind(venue.id),
  ]);
  return {venue, categories: (cats.results as CategoryRow[]).map(toCategory), items: (items.results as ItemRow[]).map(toItem)};
}

export async function listVenues(env: Env) {
  const r = await env.DB.prepare('SELECT * FROM venues ORDER BY name').all<VenueRow>();
  return r.results.map(toVenue);
}
