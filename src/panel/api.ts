// Thin client for /api. Errors carry the server's Turkish message.
import type {FullMenu, Venue} from '../shared/menu-model';

export type User = {id: string; email: string | null; role: 'admin' | 'owner'; venueId: string | null};
export type AdminUser = {id: string; email: string | null; role: 'admin' | 'owner'; venue_id: string | null; active: number; setup_expires: number | null};

export class ApiError extends Error {
  constructor(public status: number, message: string) {
    super(message);
  }
}

export async function api<T = unknown>(method: string, path: string, body?: unknown): Promise<T> {
  // Every write is sent as JSON (even DELETE without a body): the server only accepts JSON writes,
  // which keeps other sites from posting plain forms to the panel.
  const write = method !== 'GET';
  const res = await fetch('/api/' + path, {
    method,
    credentials: 'same-origin',
    headers: write ? {'content-type': 'application/json'} : {},
    body: write ? JSON.stringify(body ?? {}) : undefined,
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw new ApiError(res.status, (data as {error?: string}).error ?? 'Bir hata oldu.');
  return data as T;
}

export const getMe = () => api<{user: User | null; venues: Venue[]}>('GET', 'me');
export const getMenu = (venueId: string) => api<FullMenu>('GET', `venues/${venueId}`);
