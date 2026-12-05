// Passwords: PBKDF2-SHA256 (the Workers maximum of 100k iterations), random salt, constant-time compare.
// Sessions: random token in an HttpOnly cookie; only its SHA-256 hash is stored.
import type {Env} from './env';
import {fail, now} from './http';

const ITERATIONS = 100_000;
const SESSION_SECONDS = 60 * 60 * 24 * 30;
export const SETUP_SECONDS = 60 * 60 * 24 * 7;
const COOKIE = 'lm_session';

const enc = new TextEncoder();
const toB64 = (b: ArrayBuffer | Uint8Array) => btoa(String.fromCharCode(...new Uint8Array(b instanceof Uint8Array ? b : new Uint8Array(b))));
const fromB64 = (s: string) => Uint8Array.from(atob(s), (c) => c.charCodeAt(0));
const toHex = (b: ArrayBuffer) => [...new Uint8Array(b)].map((x) => x.toString(16).padStart(2, '0')).join('');

export const randomToken = () => toB64(crypto.getRandomValues(new Uint8Array(32))).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
export const sha256 = async (s: string) => toHex(await crypto.subtle.digest('SHA-256', enc.encode(s)));

async function derive(password: string, salt: Uint8Array) {
  const key = await crypto.subtle.importKey('raw', enc.encode(password), 'PBKDF2', false, ['deriveBits']);
  return crypto.subtle.deriveBits({name: 'PBKDF2', hash: 'SHA-256', salt, iterations: ITERATIONS}, key, 256);
}

export async function hashPassword(password: string) {
  const salt = crypto.getRandomValues(new Uint8Array(16));
  return `pbkdf2$${ITERATIONS}$${toB64(salt)}$${toB64(await derive(password, salt))}`;
}

export async function verifyPassword(password: string, stored: string | null) {
  if (!stored) return false;
  const [scheme, iter, salt, hash] = stored.split('$');
  if (scheme !== 'pbkdf2' || Number(iter) !== ITERATIONS) return false;
  const got = new Uint8Array(await derive(password, fromB64(salt)));
  const want = fromB64(hash);
  if (got.length !== want.length) return false;
  let diff = 0;
  for (let i = 0; i < got.length; i++) diff |= got[i] ^ want[i];
  return diff === 0;
}

export function checkPasswordRules(password: unknown): string {
  if (typeof password !== 'string' || password.length < 10) fail(400, 'Şifre en az 10 karakter olmalı.');
  if ((password as string).length > 200) fail(400, 'Şifre çok uzun.');
  return password as string;
}

export type SessionUser = {id: string; email: string | null; role: 'admin' | 'owner'; venueId: string | null};

function readCookie(req: Request, name: string) {
  const raw = req.headers.get('cookie') ?? '';
  for (const part of raw.split(';')) {
    const [k, ...v] = part.trim().split('=');
    if (k === name) return v.join('=');
  }
  return null;
}

function cookieAttrs(req: Request) {
  const secure = new URL(req.url).protocol === 'https:' ? '; Secure' : '';
  return `Path=/; HttpOnly; SameSite=Lax${secure}`;
}

export async function startSession(env: Env, req: Request, userId: string) {
  const token = randomToken();
  await env.DB.prepare('DELETE FROM sessions WHERE expires_at < ?').bind(now()).run();
  await env.DB.prepare('INSERT INTO sessions (token_hash, user_id, expires_at) VALUES (?, ?, ?)')
    .bind(await sha256(token), userId, now() + SESSION_SECONDS)
    .run();
  return `${COOKIE}=${token}; ${cookieAttrs(req)}; Max-Age=${SESSION_SECONDS}`;
}

export async function endSession(env: Env, req: Request) {
  const token = readCookie(req, COOKIE);
  if (token) await env.DB.prepare('DELETE FROM sessions WHERE token_hash = ?').bind(await sha256(token)).run();
  return `${COOKIE}=; ${cookieAttrs(req)}; Max-Age=0`;
}

export async function currentUser(env: Env, req: Request): Promise<SessionUser | null> {
  const token = readCookie(req, COOKIE);
  if (!token) return null;
  const row = await env.DB.prepare(
    'SELECT u.id, u.email, u.role, u.venue_id FROM sessions s JOIN users u ON u.id = s.user_id WHERE s.token_hash = ? AND s.expires_at > ?',
  )
    .bind(await sha256(token), now())
    .first<{id: string; email: string | null; role: 'admin' | 'owner'; venue_id: string | null}>();
  return row ? {id: row.id, email: row.email, role: row.role, venueId: row.venue_id} : null;
}

export function canEditVenue(user: SessionUser, venueId: string) {
  return user.role === 'admin' || user.venueId === venueId;
}
