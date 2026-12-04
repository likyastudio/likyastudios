import {useSyncExternalStore, type AnchorHTMLAttributes, type MouseEvent} from 'react';

// A small History API router: Cloudflare Pages serves index.html for every path.
const listeners = new Set<() => void>();
const notify = () => listeners.forEach((l) => l());
const isBrowser = typeof window !== 'undefined';
if (isBrowser) window.addEventListener('popstate', notify);

// The pre-renderer sets the path it is rendering; the browser reads its own location.
let serverPath = '/';
export function setServerPath(path: string) {
  serverPath = path;
}

function subscribe(l: () => void) {
  listeners.add(l);
  return () => listeners.delete(l);
}

// '/sss.html' and '/sss/' both mean '/sss' (static hosts and previews may expose either form).
const normalize = (p: string) => p.replace(/\/index\.html$/, '/').replace(/\.html$/, '').replace(/(.)\/+$/, '$1') || '/';

export function usePath() {
  return useSyncExternalStore(subscribe, () => normalize(window.location.pathname), () => serverPath);
}

export function navigate(to: string) {
  const url = new URL(to, window.location.origin);
  const samePage = url.pathname === window.location.pathname;
  window.history.pushState({}, '', url.pathname + url.search + url.hash);
  notify();
  if (url.hash) {
    requestAnimationFrame(() => document.getElementById(url.hash.slice(1))?.scrollIntoView());
  } else if (!samePage) {
    window.scrollTo(0, 0);
  }
}

// Turkish lives at the root, English under /en.
export type SiteLang = 'tr' | 'en';

export function langOf(path: string): SiteLang {
  return path === '/en' || path.startsWith('/en/') ? 'en' : 'tr';
}

/** The same page without the /en prefix: '/en/sss' -> '/sss', '/en' -> '/'. */
export function stripLang(path: string) {
  if (langOf(path) === 'tr') return path || '/';
  return path.slice(3) || '/';
}

/** Puts an internal link into the given language: '/sss' -> '/en/sss', '/#hesap' -> '/en#hesap'. */
export function localize(to: string, lang: SiteLang) {
  if (lang === 'tr' || !to.startsWith('/') || langOf(to.split('#')[0]) === 'en') return to;
  const [path, hash] = to.split('#');
  return '/en' + (path === '/' ? '' : path) + (hash !== undefined ? '#' + hash : '');
}

type LinkProps = AnchorHTMLAttributes<HTMLAnchorElement> & {to: string; keepLang?: boolean};

export function Link({to, keepLang = true, onClick, children, ...rest}: LinkProps) {
  const lang = langOf(usePath());
  const href = keepLang ? localize(to, lang) : to;
  function handle(e: MouseEvent<HTMLAnchorElement>) {
    onClick?.(e);
    if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
    if (/^(https?:|mailto:|tel:)/.test(href)) return;
    e.preventDefault();
    navigate(href);
  }
  return (
    <a href={href} onClick={handle} {...rest}>
      {children}
    </a>
  );
}

/** Picks the Turkish or English variant for the page being shown. */
export function useL() {
  const lang = langOf(usePath());
  return <T,>(tr: T, en: T): T => (lang === 'en' ? en : tr);
}

export function useLang() {
  return langOf(usePath());
}

